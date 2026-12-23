import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const params = (call) => new URL(call.path, "http://supabase").searchParams;
const load = async (part) => send("GET", `/today/${part}`, { token: await makeToken() });

// 23 December in India, but still the 22nd for a server in UTC
beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T20:00:00Z") }));
afterEach(() => vi.useRealTimers());

test("the posts are those of today in India, older ones that are not posted, and those with changes", async () => {
  const row = { id: "p1", projects: { project_name: "Lotus social", clients: { client_name: "Lotus" } } };
  const calls = fakeSupabase({ "/rest/v1/posts": [200, [row]] });
  expect((await load("posts")).json()).toEqual([{ id: "p1", project_name: "Lotus social", client_name: "Lotus" }]);
  expect(params(calls[0]).get("or")).toBe(
    "(to_be_posted_date.eq.2026-12-23,and(to_be_posted_date.lt.2026-12-23,status.neq.posted),status.eq.changes_suggested)",
  );
});

test("the plans have open contents or a shoot that is still to come", async () => {
  const plan = (id, shoot_date, contents) => ({ id, shoot_date, contents, clients: { client_name: "Lotus" } });
  const calls = fakeSupabase({
    "/rest/v1/production_plans": [
      200,
      [plan("finished", "2026-12-22", []), plan("open", "2026-12-01", [{ id: "c1" }]), plan("today", "2026-12-23", [])],
    ],
  });
  expect((await load("plans")).json().map((row) => row.id)).toEqual(["open", "today"]);
  expect(params(calls[0]).get("contents.shoot_completed")).toBe("eq.false");
  expect(params(calls[0]).get("contents.moved_to_post_id")).toBe("is.null");
});

test("the shoots are those of today in India, without cancelled ones", async () => {
  const row = { id: "s1", start_time: "10:00:00", end_time: "12:30:00", clients: { client_name: "Lotus" }, production_plans: null };
  const calls = fakeSupabase({ "/rest/v1/shoot_bookings": [200, [row]] });
  expect((await load("shoots")).json()).toEqual([
    { id: "s1", start_time: "10:00", end_time: "12:30", client_name: "Lotus", plan_name: null },
  ]);
  expect([params(calls[0]).get("shoot_date"), params(calls[0]).get("status")]).toEqual(["eq.2026-12-23", "neq.cancelled"]);
});

test("asks the database as the signed-in user, and a role without access gets empty lists", async () => {
  fakeSupabase({ "/rest/v1/posts": [200, []], "/rest/v1/production_plans": [200, []], "/rest/v1/shoot_bookings": [200, []] });
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  const token = await makeToken();
  for (const part of ["posts", "plans", "shoots"]) {
    const answer = await send("GET", `/today/${part}`, { token });
    expect([answer.statusCode, answer.json()]).toEqual([200, []]);
  }
  const reads = fetchSpy.mock.calls.filter(([url]) => String(url).includes("/rest/v1/"));
  expect(reads).toHaveLength(3);
  for (const [, options] of reads) expect(new Headers(options.headers).get("authorization")).toBe(`Bearer ${token}`);
});

test("Today needs a login", async () => {
  fakeSupabase();
  for (const part of ["posts", "plans", "shoots"]) expect((await send("GET", `/today/${part}`)).statusCode).toBe(401);
});
