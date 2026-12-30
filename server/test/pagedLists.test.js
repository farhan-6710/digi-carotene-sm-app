import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const MEMBER = "6f1c1d5e-0000-4000-8000-0000000000a1";
const token = await makeToken({ expires: "10 years" }); // the tests change the clock
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const open = (address) => send("GET", address, { token });

// 9:10 in the morning in India
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T03:40:00Z") });
});
afterEach(() => vi.useRealTimers());

// How the calls to Supabase answer: a number for a call that counts, the rows for the last one
function fakeList(table, { counts, rows = [] }) {
  const answers = counts.map((count) => [200, [], { "content-range": `*/${count}` }]);
  const calls = fakeSupabase({ get [`/rest/v1/${table}`]() { return answers.shift() ?? [200, rows]; } });
  return calls;
}

describe("the shoots of the team", () => {
  const TABLE = "dc_shoot_bookings";

  test("each choice has its number, and the open one its rows", async () => {
    const row = { id: "s1", start_time: "10:00:00", end_time: "11:00:00", clients: { client_name: "Acme" }, production_plans: null };
    const calls = fakeList(TABLE, { counts: [61, 2, 3, 4], rows: [row] });
    const answer = (await open("/shoot-bookings/team?show=booked&page=1")).json();
    expect(answer).toMatchObject({ total: 61, page: 1, page_count: 3 });
    expect(answer.counts).toEqual({ booked: 61, "to-complete": 2, completed: 3, cancelled: 4 });
    expect(answer.rows).toEqual([{ id: "s1", start_time: "10:00", end_time: "11:00", client_name: "Acme", plan_name: null }]);
    expect(params(calls.at(-1)).get("offset")).toBe("30");
    expect(params(calls.at(-1)).get("limit")).toBe("30");
  });

  test("a booked shoot moves from upcoming to to complete once it has started", async () => {
    const calls = fakeList(TABLE, { counts: [1, 1, 1, 1] });
    await open("/shoot-bookings/team?show=booked");
    const [upcoming, toComplete] = calls.map((call) => params(call).get("or"));
    expect(upcoming).toBe('(shoot_date.gt.2026-03-10,and(shoot_date.eq.2026-03-10,start_time.gt."09:10"))');
    expect(toComplete).toBe('(shoot_date.lt.2026-03-10,and(shoot_date.eq.2026-03-10,start_time.lte."09:10"))');
  });

  test("the soonest shoot comes first, finished ones the newest first", async () => {
    const orders = { booked: "shoot_date.asc,start_time.asc,id.asc", completed: "shoot_date.desc,start_time.desc,id.asc" };
    for (const [show, order] of Object.entries(orders)) {
      const calls = fakeList(TABLE, { counts: [1, 1, 1, 1] });
      await open(`/shoot-bookings/team?show=${show}`);
      expect(params(calls.at(-1)).get("order")).toBe(order);
    }
  });

  test("the search counts and loads the same shoots, over all pages", async () => {
    const calls = fakeList(TABLE, { counts: [1, 0, 0, 0], rows: [{ id: "s1", start_time: "10:00", end_time: "11:00", found_client: null, found_plan: {} }] });
    const answer = (await open("/shoot-bookings/team?show=completed&search=A%2CB.")).json();
    expect(calls).toHaveLength(5);
    for (const call of calls) {
      expect(params(call).get("found_client.client_name")).toBe("imatch.A,B\\.");
      expect(params(call).get("found_plan.plan_name")).toBe("imatch.A,B\\.");
      expect(params(call).getAll("or").at(-1)).toBe('(notes.imatch."A,B\\\\.",found_client.not.is.null,found_plan.not.is.null)');
    }
    expect(Object.keys(answer.rows[0])).not.toContain("found_client");
  });
});

describe("the meetings", () => {
  const TABLE = "dc_lead_meetings";

  test("those of deleted leads are left out of the rows and the numbers", async () => {
    const calls = fakeList(TABLE, { counts: [1, 2, 3] });
    const answer = (await open("/lead-meetings?when=past&page=7")).json();
    expect(answer).toEqual({ rows: [], total: 3, page: 0, page_count: 1, counts: { upcoming: 1, no_result: 2, past: 3 } });
    for (const call of calls) expect(params(call).get("lead.deleted_at")).toBe("is.null");
  });

  test("an open meeting is upcoming on its whole day, then it waits for its result", async () => {
    const calls = fakeList(TABLE, { counts: [1, 1, 1] });
    await open("/lead-meetings?when=upcoming");
    expect(calls.slice(0, 3).map((call) => [params(call).get("status"), params(call).get("from_date")])).toEqual([
      ["neq.completed", "gte.2026-03-10"],
      ["neq.completed", "lt.2026-03-10"],
      ["eq.completed", null],
    ]);
    expect(params(calls.at(-1)).get("order")).toBe("dc_meeting_starts_at.asc,id.asc");
  });

  test("a person has the meetings they lead and those they come along to, also in a search", async () => {
    const calls = fakeList(TABLE, { counts: [1, 1, 1] });
    await open(`/lead-meetings?when=no_result&person=${MEMBER}&search=demo`);
    for (const call of calls) {
      expect(params(call).getAll("or")).toEqual([
        `(owner_id.eq.${MEMBER},attendee_ids.cs.{${MEMBER}})`,
        '(title.imatch."demo",description.imatch."demo",found_lead.not.is.null)',
      ]);
    }
    expect(params(calls.at(-1)).get("order")).toBe("dc_meeting_starts_at.desc,id.asc");
  });
});

test("an unknown choice or person is a 400", async () => {
  const calls = fakeSupabase();
  for (const address of ["/shoot-bookings/team", "/shoot-bookings/team?show=toString", "/lead-meetings", "/lead-meetings?when=past&person=me"]) {
    expect((await open(address)).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});
