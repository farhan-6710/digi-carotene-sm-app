import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const PROFILES = "/rest/v1/profiles";
const LEADS = "HEAD /rest/v1/leads";
const FOLLOW_UPS = "HEAD /rest/v1/lead_follow_ups";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const NOW = "2026-12-21T19:00:00.000Z"; // half past midnight on the 22nd in India

const token = await makeToken();
const signedInAs = (team_role) => ({ [PROFILES]: [200, [{ team_member_id: ME, team_members: { id: ME, team_role } }]] });
const counted = (total) => [200, null, { "content-range": `*/${total}` }];
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ now: new Date(NOW), toFake: ["Date"] });
});
afterEach(() => vi.useRealTimers());

describe("the two CRM cards on the dashboard", () => {
  test("count from midnight in India, without closed and deleted leads", async () => {
    const calls = fakeSupabase({ ...signedInAs("admin"), [LEADS]: counted(4) });
    const answer = await send("GET", "/leads/counts", { token });
    expect(answer.json()).toEqual({ new_today: 4, overdue: 4 });

    const [newToday, overdue] = calls.slice(1).map(params);
    expect(newToday.get("created_at")).toBe("gte.2026-12-22T00:00:00+05:30");
    expect(overdue.get("next_follow_up_at")).toBe(`lt.${NOW}`);
    expect(overdue.get("stage")).toBe("not.in.(won,lost,junk)");
    for (const query of [newToday, overdue]) expect(query.get("deleted_at")).toBe("is.null");
  });

  test("count only their own leads for a sales executive, and everyone's for the others", async () => {
    for (const [role, owner] of [["sales_executive", `eq.${ME}`], ["sales_manager", null], ["admin", null]]) {
      const calls = fakeSupabase({ ...signedInAs(role), [LEADS]: counted(1) });
      await send("GET", `/leads/counts?owner_id=other`, { token });
      expect(calls.slice(1).map((call) => params(call).get("owner_id"))).toEqual([owner, owner]);
    }
  });

  test("are an error when counting fails, never 0", async () => {
    fakeSupabase({ ...signedInAs("admin"), [LEADS]: [500, { message: "boom" }] });
    expect((await send("GET", "/leads/counts", { token })).statusCode).toBe(500);
  });

  test("are only for the team", async () => {
    fakeSupabase({ [PROFILES]: [200, [{ team_members: null }]] });
    expect((await send("GET", "/leads/counts", { token })).statusCode).toBe(403);
  });
});

describe("the number in the sidebar", () => {
  test("counts the member's own open follow-ups that are past due, on leads that are not deleted", async () => {
    const calls = fakeSupabase({ ...signedInAs("admin"), [FOLLOW_UPS]: counted(3) });
    const answer = await send("GET", "/leads/overdue-follow-ups/count", { token });
    expect(answer.json()).toEqual({ count: 3 });
    const query = params(calls[1]);
    expect(query.get("owner_id")).toBe(`eq.${ME}`);
    expect(query.get("status")).toBe("eq.pending");
    expect(query.get("due_at")).toBe(`lt.${NOW}`);
    expect(query.get("lead.deleted_at")).toBe("is.null");
    expect(query.get("select")).toContain("leads!inner");
  });

  test("is 0 for someone who is not in the team", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, [{ team_member_id: null }]] });
    expect((await send("GET", "/leads/overdue-follow-ups/count", { token })).json()).toEqual({ count: 0 });
    expect(calls).toHaveLength(1);
  });
});
