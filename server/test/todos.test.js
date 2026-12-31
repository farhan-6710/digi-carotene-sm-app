import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const TODOS = "/rest/v1/dc_team_todos";
const PROFILES = "/rest/v1/dc_profiles";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000a2";
const ID = "6f1c1d5e-0000-4000-8000-0000000000e1";
const CALL_BLOOM = { title: " Call Bloom ", description: "  ", eta_date: "2026-01-02", eta_time: "10:00 AM", status: "pending" };

const token = await makeToken();
const signedInAs = (team_member_id) => ({ [PROFILES]: [200, [{ team_member_id }]] });
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the to-do list", () => {
  test("is the signed-in member's own, by date and then time", async () => {
    const calls = fakeSupabase({ ...signedInAs(ME), [TODOS]: [200, [{ id: ID }]] });
    const answer = await send("GET", "/todos", { token });
    expect(answer.json()).toEqual([{ id: ID }]);
    expect(params(calls[1]).get("team_member_id")).toBe(`eq.${ME}`);
    expect(params(calls[1]).get("order")).toBe("eta_date.asc,eta_time.asc,id.asc");
  });

  test("is empty for someone who is not in the team", async () => {
    const calls = fakeSupabase(signedInAs(null));
    expect((await send("GET", "/todos", { token })).json()).toEqual([]);
    expect(calls).toHaveLength(1);
  });
});

describe("adding a to-do", () => {
  test("trims the title, saves an empty description as null, and takes the member from the login", async () => {
    const calls = fakeSupabase({ ...signedInAs(ME), [TODOS]: [201, { id: ID }] });
    const answer = await send("POST", "/todos", { token, body: { ...CALL_BLOOM, team_member_id: OTHER } });
    expect(answer.statusCode).toBe(201);
    expect(calls[1].body).toEqual({ ...CALL_BLOOM, title: "Call Bloom", description: null, team_member_id: ME });
  });

  test("is refused for someone who is not in the team", async () => {
    const calls = fakeSupabase(signedInAs(null));
    expect((await send("POST", "/todos", { token, body: CALL_BLOOM })).statusCode).toBe(403);
    expect(calls).toHaveLength(1);
  });

  test("needs a title, a date, a time and a known status", async () => {
    const calls = fakeSupabase();
    const problems = [
      ["To-do name is required.", { title: "  " }],
      ["To-do name is required.", { title: undefined }],
      ["Pick a due date.", { eta_date: "soon" }],
      ["Pick a due date.", { eta_date: undefined }],
      ["Pick a due time.", { eta_time: "noon" }],
      ["Pick a due time.", { eta_time: undefined }],
      ["Pick a status from the list.", { status: "done" }],
    ];
    for (const [error, values] of problems) {
      const answer = await send("POST", "/todos", { token, body: { ...CALL_BLOOM, ...values } });
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error });
    }
    expect(calls).toHaveLength(0);
  });
});

describe("changing a to-do", () => {
  test("saves only the sent fields, and never moves it to another member", async () => {
    const calls = fakeSupabase({ [TODOS]: [200, [{ id: ID }]] });
    await send("PUT", `/todos/${ID}`, { token, body: { status: "completed", team_member_id: OTHER } });
    expect(calls[0].body).toEqual({ status: "completed" });
    expect(params(calls[0]).get("id")).toBe(`eq.${ID}`);
  });

  test("can empty the description but not the title", async () => {
    const calls = fakeSupabase({ [TODOS]: [200, [{ id: ID }]] });
    await send("PUT", `/todos/${ID}`, { token, body: { description: "" } });
    expect(calls[0].body).toEqual({ description: null });
    expect((await send("PUT", `/todos/${ID}`, { token, body: { title: " " } })).statusCode).toBe(400);
  });
});

test("deleting removes the one to-do", async () => {
  const calls = fakeSupabase({ [TODOS]: [200, [{ id: ID }]] });
  expect((await send("DELETE", `/todos/${ID}`, { token })).statusCode).toBe(200);
  expect(calls[0].method).toBe("DELETE");
  expect(params(calls[0]).get("id")).toBe(`eq.${ID}`);
});

test("a to-do that is missing or someone else's is a 404, and so is a broken id", async () => {
  const calls = fakeSupabase({ [TODOS]: [200, []] });
  for (const method of ["PUT", "DELETE"]) {
    const answer = await send(method, `/todos/${ID}`, { token, body: CALL_BLOOM });
    expect(answer.statusCode).toBe(404);
    expect(answer.json()).toEqual({ error: "To-do not found." });
    expect((await send(method, "/todos/abc", { token, body: CALL_BLOOM })).statusCode).toBe(404);
  }
  expect(calls).toHaveLength(2);
});

test("the to-dos need a login", async () => {
  fakeSupabase();
  expect((await send("GET", "/todos")).statusCode).toBe(401);
});
