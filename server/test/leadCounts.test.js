import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const PROFILES = "/rest/v1/dc_profiles";
const LEADS = "HEAD /rest/v1/dc_leads";
const FOLLOW_UPS = "HEAD /rest/v1/dc_lead_follow_ups";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const NOW = "2026-12-21T19:00:00.000Z";

const token = await makeToken();
const signedInAs = (role) => ({ [PROFILES]: [200, [{ team_member_id: ME, team_members: memberWith(ME, role) }]] });
const counted = (total) => [200, null, { "content-range": `*/${total}` }];
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ now: new Date(NOW), toFake: ["Date"] });
});
afterEach(() => vi.useRealTimers());

describe("the two CRM cards on the dashboard", () => {
  test("count the period and the days before it, and what is late now, without closed and deleted leads", async () => {
    const [from, to] = ["2026-11-30T18:30:00.000Z", "2026-12-31T18:29:59.999Z"];
    const [before_from, before_to] = ["2026-10-31T18:30:00.000Z", "2026-11-21T19:00:00.000Z"];
    const calls = fakeSupabase({ ...signedInAs("Admin"), [LEADS]: counted(4) });
    const address = `/leads/counts?${new URLSearchParams({ from, to, before_from, before_to })}`;
    const answer = await send("GET", address, { token });
    expect(answer.json()).toEqual({ new_leads: 4, new_leads_before: 4, overdue: 4, newly_overdue: 4 });

    const [added, addedBefore, overdue, newlyOverdue] = calls.slice(-4).map(params);
    expect(added.getAll("created_at")).toEqual([`gte.${from}`, `lte.${to}`]);
    expect(addedBefore.getAll("created_at")).toEqual([`gte.${before_from}`, `lte.${before_to}`]);
    expect(overdue.getAll("next_follow_up_at")).toEqual([`lt.${NOW}`]);
    expect(newlyOverdue.getAll("next_follow_up_at")).toEqual([`lt.${NOW}`, `gte.${from}`, `lte.${to}`]);
    expect(overdue.get("stage")).toBe("not.in.(won,lost,junk)");
    for (const query of [added, addedBefore, overdue, newlyOverdue]) expect(query.get("deleted_at")).toBe("is.null");
  });

  test("have no limit without a period, and refuse one that is not a time", async () => {
    const calls = fakeSupabase({ ...signedInAs("Admin"), [LEADS]: counted(4) });
    await send("GET", "/leads/counts", { token });
    expect(params(calls.at(-1)).getAll("created_at")).toEqual([]);
    expect((await send("GET", "/leads/counts?from=yesterday", { token })).statusCode).toBe(400);
  });

  test("count only their own leads for a sales executive, and everyone's for the others", async () => {
    for (const [role, owner] of [["Sales Executive", `eq.${ME}`], ["Sales Manager", null], ["Admin", null]]) {
      const calls = fakeSupabase({ ...signedInAs(role), [LEADS]: counted(1) });
      await send("GET", `/leads/counts?owner_id=other`, { token });
      expect(calls.slice(-4).map((call) => params(call).get("owner_id"))).toEqual([owner, owner, owner, owner]);
    }
  });

  test("are an error when counting fails, never 0", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [LEADS]: [500, { message: "boom" }] });
    expect((await send("GET", "/leads/counts", { token })).statusCode).toBe(500);
  });
});

describe("the number in the sidebar", () => {
  test("counts the member's own open follow-ups that are past due, on leads that are not deleted", async () => {
    const calls = fakeSupabase({ ...signedInAs("Admin"), [FOLLOW_UPS]: counted(3) });
    const answer = await send("GET", "/leads/overdue-follow-ups/count", { token });
    expect(answer.json()).toEqual({ count: 3 });
    const query = params(calls.at(-1));
    expect(query.get("owner_id")).toBe(`eq.${ME}`);
    expect(query.get("status")).toBe("eq.pending");
    expect(query.get("due_at")).toBe(`lt.${NOW}`);
    expect(query.get("lead.deleted_at")).toBe("is.null");
    expect(query.get("select")).toContain("lead:dc_leads!inner");
  });
});
