import { afterEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const MEMBER_ID = "22222222-2222-4222-8222-222222222222";
const OTHER_ID = "33333333-3333-4333-8333-333333333333";
const PROFILES = "/rest/v1/dc_profiles";
const FOLLOW_UPS = "/rest/v1/dc_lead_follow_ups";
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callTo = (calls, table) => calls.find((call) => call.path.startsWith(`/rest/v1/${table}?`));

// Supabase for a member with this role
const fakeRole = (role, answers = {}) =>
  fakeSupabase({
    [PROFILES]: [200, [{ team_members: memberWith(MEMBER_ID, role) }]],
    ...answers,
    "/rest/v1/": [200, []],
  });

const load = async (query = "") => send("GET", `/lead-follow-ups${query}`, { token: await makeToken() });

afterEach(() => vi.useRealTimers());

describe("whose work", () => {
  test("a sales executive only gets their own, whoever they ask for", async () => {
    for (const query of ["", `?owner_id=${OTHER_ID}`]) {
      const calls = fakeRole("Sales Executive");
      expect((await load(query)).statusCode).toBe(200);
      expect(params(callTo(calls, "dc_lead_follow_ups")).get("owner_id")).toBe(`eq.${MEMBER_ID}`);
      expect(params(callTo(calls, "dc_leads")).get("owner_id")).toBe(`eq.${MEMBER_ID}`);
    }
  });

  test("an admin and a sales manager get everyone, or one person", async () => {
    for (const role of ["Admin", "Sales Manager"]) {
      const everyone = fakeRole(role);
      await load();
      expect(params(callTo(everyone, "dc_lead_follow_ups")).has("owner_id")).toBe(false);
      expect(params(callTo(everyone, "dc_lead_meetings")).has("or")).toBe(false);

      const one = fakeRole(role);
      await load(`?owner_id=${OTHER_ID}`);
      expect(params(callTo(one, "dc_leads")).get("owner_id")).toBe(`eq.${OTHER_ID}`);
      expect(params(callTo(one, "dc_lead_meetings")).get("or")).toBe(
        `(owner_id.eq.${OTHER_ID},attendee_ids.cs.{${OTHER_ID}})`,
      );
    }
  });

  test("an id that is no id never reaches a filter, and clients get nothing", async () => {
    const calls = fakeRole("Admin");
    expect((await load("?owner_id=x,id.not.is.null")).statusCode).toBe(400);
    expect(calls).toHaveLength(0);
    fakeSupabase({ [PROFILES]: [200, [{ team_members: null }]] });
    expect((await load()).statusCode).toBe(403);
  });
});

describe("which day", () => {
  test("today is the day in India, and overdue is exact to the minute", async () => {
    // Already the 22nd in India, 01:30 in the morning
    vi.useFakeTimers({ now: new Date("2026-12-21T20:00:00Z"), toFake: ["Date"] });
    const past = { id: "past", due_at: "2026-12-21T19:59:00+00:00" };
    const next = { id: "next", due_at: "2026-12-21T20:01:00+00:00" };
    const calls = fakeRole("Admin", { [FOLLOW_UPS]: [200, [past, next]], "/rest/v1/dc_leads": [200, [{ id: "new" }]] });

    expect((await load()).json()).toEqual({ overdue: [past], due_today: [next], new_leads: [{ id: "new" }], meetings: [] });
    expect(params(callTo(calls, "dc_lead_follow_ups")).getAll("due_at")).toEqual(["lte.2026-12-22T23:59:59.999+05:30"]);
    expect(params(callTo(calls, "dc_lead_meetings")).get("from_date")).toBe("eq.2026-12-22");
  });

  test("a picked day shows only that day: nothing overdue and no new leads", async () => {
    const row = { id: "f1", due_at: "2026-01-05T05:30:00+00:00" };
    const calls = fakeRole("Admin", { [FOLLOW_UPS]: [200, [row]] });
    expect((await load("?date=2026-01-05")).json()).toEqual({ overdue: [], due_today: [row], new_leads: [], meetings: [] });
    expect(params(callTo(calls, "dc_lead_follow_ups")).getAll("due_at")).toEqual([
      "lte.2026-01-05T23:59:59.999+05:30",
      "gte.2026-01-05T00:00:00+05:30",
    ]);
    expect(callTo(calls, "dc_leads")).toBeUndefined();
    expect((await load("?date=tomorrow")).statusCode).toBe(400);
  });

  test("leaves out deleted leads, and leads that someone called", async () => {
    const calls = fakeRole("Admin");
    await load();
    expect(params(callTo(calls, "dc_lead_follow_ups")).get("lead.deleted_at")).toBe("is.null");
    expect(params(callTo(calls, "dc_lead_meetings")).get("lead.deleted_at")).toBe("is.null");
    expect(params(callTo(calls, "dc_leads")).get("deleted_at")).toBe("is.null");
    expect(params(callTo(calls, "dc_leads")).get("first_contacted_at")).toBe("is.null");
  });

  test("one part that fails is an error, never an empty day", async () => {
    fakeRole("Admin", { "/rest/v1/dc_lead_meetings": [500, { code: "XX000", message: "down", details: null }] });
    expect((await load()).statusCode).toBe(500);
  });
});
