import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const params = (call) => new URL(call.path, "http://supabase").searchParams;
const load = async (part) => send("GET", `/dashboard/${part}`, { token: await makeToken() });

const MY_PROJECTS = "/rest/v1/rpc/dc_my_project_ids";

// What Supabase answers about the signed-in member and their own projects
const signedInAs = (role, projects = []) => ({
  "/rest/v1/dc_profiles": [200, [{ team_members: memberWith("me", role) }]],
  [MY_PROJECTS]: [200, projects.map((project) => project.id)],
  "/rest/v1/dc_sm_projects": [200, projects],
});

// 23 December in India, but still the 22nd for a server in UTC
beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T20:00:00Z") }));
afterEach(() => vi.useRealTimers());

test("the posts are those of today in India, older ones that are not posted, and those with changes", async () => {
  const row = { id: "p1", projects: { project_name: "Lotus social", clients: { client_name: "Lotus" } } };
  const calls = fakeSupabase({ "/rest/v1/dc_posts": [200, [row]] });
  expect((await load("posts")).json()).toEqual([{ id: "p1", project_name: "Lotus social", client_name: "Lotus" }]);
  expect(calls).toHaveLength(1);
  const query = params(calls[0]);
  expect(query.get("or")).toBe(
    "(to_be_posted_date.eq.2026-12-23,and(to_be_posted_date.lt.2026-12-23,status.neq.posted),status.eq.changes_suggested)",
  );
  // Row level security picks whose posts they are, and the buttons need to know who created them
  expect(query.get("project_id")).toBeNull();
  expect(query.get("select")).toContain("created_by");
});

test("the plans have open contents or a shoot that is still to come", async () => {
  const plan = (id, shoot_date, contents) => ({ id, shoot_date, contents, clients: { client_name: "Lotus" } });
  const calls = fakeSupabase({
    "/rest/v1/dc_production_plans": [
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
  const calls = fakeSupabase({ ...signedInAs("Admin"), "/rest/v1/dc_shoot_bookings": [200, [row]] });
  expect((await load("shoots")).json()).toEqual([
    { id: "s1", start_time: "10:00", end_time: "12:30", client_name: "Lotus", plan_name: null },
  ]);
  const query = params(calls.find((call) => call.path.startsWith("/rest/v1/dc_shoot_bookings")));
  expect([query.get("shoot_date"), query.get("status")]).toEqual(["eq.2026-12-23", "neq.cancelled"]);
});

const shoot = (id, client_id, plan_name) => ({
  id, client_id, start_time: "10:00:00", end_time: "11:00:00", production_plans: plan_name ? { plan_name } : null,
});

test("a member gets only the shoots of their plans and of the clients of their projects", async () => {
  const shoots = [shoot("my-plan", "c9", "January"), shoot("my-client", "c1"), shoot("of-others", "c2")];
  const calls = fakeSupabase({
    ...signedInAs("Editor/Designer", [{ id: "p1", client_id: "c1" }]),
    "/rest/v1/dc_shoot_bookings": [200, shoots],
  });
  expect((await load("shoots")).json().map((row) => row.id)).toEqual(["my-plan", "my-client"]);
  // The clients are those of the member's own projects
  expect(calls.some((call) => params(call).get("id") === "in.(p1)")).toBe(true);
});

test("someone without projects gets only the shoots of their plans, an admin every shoot", async () => {
  const shoots = [shoot("my-plan", "c1", "January"), shoot("of-others", "c1")];
  fakeSupabase({ ...signedInAs("Editor/Designer"), "/rest/v1/dc_shoot_bookings": [200, shoots] });
  expect((await load("shoots")).json().map((row) => row.id)).toEqual(["my-plan"]);

  fakeSupabase({ ...signedInAs("Admin"), "/rest/v1/dc_shoot_bookings": [200, shoots] });
  expect((await load("shoots")).json()).toHaveLength(2);
});

test("asks the database as the signed-in user, and a role without access gets empty lists", async () => {
  fakeSupabase({
    ...signedInAs("Admin"),
    "/rest/v1/dc_posts": [200, []],
    "/rest/v1/dc_production_plans": [200, []],
    "/rest/v1/dc_shoot_bookings": [200, []],
  });
  const fetchSpy = vi.spyOn(globalThis, "fetch");
  const token = await makeToken();
  for (const part of ["posts", "plans", "shoots"]) {
    const answer = await send("GET", `/dashboard/${part}`, { token });
    expect([answer.statusCode, answer.json()]).toEqual([200, []]);
  }
  const reads = fetchSpy.mock.calls.filter(([url]) => /rest\/v1\/(dc_posts|dc_production_plans|dc_shoot_bookings)/.test(url));
  expect(reads).toHaveLength(3);
  for (const [, options] of reads) expect(new Headers(options.headers).get("authorization")).toBe(`Bearer ${token}`);
});

test("Today needs a login", async () => {
  fakeSupabase();
  for (const part of ["posts", "plans", "shoots"]) expect((await send("GET", `/dashboard/${part}`)).statusCode).toBe(401);
});
