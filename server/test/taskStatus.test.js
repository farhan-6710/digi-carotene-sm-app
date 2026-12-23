import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, TASK, TASK_2] = ["a1", "b1", "b2"].map(id);
const RPC = "/rest/v1/rpc";
const VIEWS = "/rest/v1/task_saved_views";

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("changing the status", () => {
  const put = (body) => send("PUT", `/tasks/${TASK}/status`, { token, body });

  test("sends the action, the clean note and the override to the database", async () => {
    const calls = fakeSupabase({ [RPC]: [200, null] });
    expect((await put({ action: "block", note: " Waiting ", reviewer_id: "" })).statusCode).toBe(200);
    expect(calls[0].body).toEqual({
      p_task_id: TASK, p_action: "block", p_note: "Waiting", p_reviewer_id: null, p_override: null,
    });
  });

  test("open blockers and subtasks come back with a code that says which", async () => {
    const error = { code: "P0001", message: "Cannot complete DC-1 yet.", details: "open_items blockers subtasks" };
    fakeSupabase({ [RPC]: [400, error] });
    const res = await put({ action: "complete" });
    expect([res.statusCode, res.json()]).toEqual([409, { error: error.message, code: error.details }]);
  });

  test("the database's own rules reach the user, other errors do not", async () => {
    fakeSupabase({ [RPC]: [400, { code: "P0001", message: "A reason is required.", details: null }] });
    expect((await put({ action: "block" })).json()).toEqual({ error: "A reason is required." });
    fakeSupabase({ [RPC]: [500, { code: "XX000", message: "secret", details: "secret" }] });
    expect((await put({ action: "block" })).json()).toEqual({ error: "Something went wrong. Please try again." });
  });

  test("an unknown action, override or reviewer is refused", async () => {
    fakeSupabase();
    for (const body of [{ action: "x" }, { action: "start", override: "x" }, { action: "start", reviewer_id: "x" }]) {
      expect((await put(body)).statusCode).toBe(400);
    }
  });
});

test("another due time goes to the database with its reason", async () => {
  const calls = fakeSupabase({ [RPC]: [200, null] });
  const body = { due_at: "2026-12-20T13:30:00.000Z", due_has_time: true, reason: " Client asked " };
  expect((await send("PUT", `/tasks/${TASK}/due`, { token, body })).statusCode).toBe(200);
  expect(calls[0].body).toEqual({ p_task_id: TASK, p_due_at: body.due_at, p_due_has_time: true, p_reason: "Client asked" });
  expect((await send("PUT", `/tasks/${TASK}/due`, { token, body: { due_at: "x" } })).statusCode).toBe(400);
});

describe("changing many tasks", () => {
  const put = (body) => send("PUT", "/tasks/bulk", { token, body });

  test("answers per task, without raw database texts", async () => {
    const results = [
      { task_id: TASK, ok: true, error: null, previous: { priority: "low" } },
      { task_id: TASK_2, ok: false, error: "Not allowed.", previous: null },
      { task_id: id("b3"), ok: false, error: 'insert violates foreign key "x"', previous: null },
    ];
    const calls = fakeSupabase({ [RPC]: [200, results] });
    const res = await put({ ids: [TASK, TASK_2, id("b3")], action: "priority", values: { priority: "high", extra: 1 } });
    expect(res.json().map((result) => result.error)).toEqual([null, "Not allowed.", "This change could not be saved."]);
    expect(calls[0].body.p_payload).toEqual({ priority: "high" });
  });

  test("restore puts back the old values of each task", async () => {
    const calls = fakeSupabase({ [RPC]: [200, []] });
    await put({ ids: [TASK], action: "restore", values: { [TASK]: { priority: "low", extra: 1 } } });
    expect(calls[0].body.p_payload).toEqual({ [TASK]: { priority: "low" } });
  });

  test("a request that is not complete is refused", async () => {
    fakeSupabase();
    for (const body of [
      {}, { ids: ["x"], action: "priority", values: {} }, { ids: [TASK], action: "toString", values: {} },
      { ids: [TASK], action: "priority" }, { ids: [TASK], action: "restore", values: {} },
    ]) {
      expect((await put(body)).statusCode).toBe(400);
    }
  });
});

describe("searching", () => {
  const search = (q) => send("GET", `/tasks/search?q=${encodeURIComponent(q)}`, { token });

  test("finds tasks that are not deleted, people and projects with their kind", async () => {
    const calls = fakeSupabase({ "/rest/v1/dev_projects": [200, [{ id: "p", project_name: "Site" }]], "/rest/v1/": [200, []] });
    expect((await search("site")).json()).toEqual({
      tasks: [], people: [], projects: [{ id: "p", project_name: "Site", kind: "dev" }],
    });
    const tasks = params(calls.find((call) => call.path.startsWith("/rest/v1/tasks")));
    expect([tasks.get("deleted_at"), tasks.get("limit")]).toEqual(["is.null", "8"]);
  });

  test("the typed text never changes the filter", async () => {
    const calls = fakeSupabase({ "/rest/v1/": [200, []] });
    await search('a%b_c\\,(d)*"e');
    const tasks = params(calls.find((call) => call.path.startsWith("/rest/v1/tasks")));
    const pattern = "%a b\\_c d e%";
    expect(tasks.get("or")).toBe(`(key.ilike.${pattern},title.ilike.${pattern},description.ilike.${pattern})`);
  });

  test("too little text finds nothing and asks nothing", async () => {
    const calls = fakeSupabase();
    expect((await search("a%")).json()).toEqual({ tasks: [], people: [], projects: [] });
    expect(calls).toHaveLength(0);
  });
});

describe("saved views", () => {
  const PROFILE = { "/rest/v1/profiles": [200, { team_member_id: ME }] };

  test("a view is saved for the signed-in member", async () => {
    const calls = fakeSupabase({ ...PROFILE, [VIEWS]: [201, null] });
    const body = { name: " Mine ", query: "due=overdue", shared: true, team_member_id: TASK };
    expect((await send("POST", "/task-saved-views", { token, body })).statusCode).toBe(201);
    expect(calls.at(-1).body).toEqual({ team_member_id: ME, name: "Mine", query: "due=overdue", shared: true });
  });

  test("it needs a name of at most 60 characters", async () => {
    fakeSupabase(PROFILE);
    for (const name of [" ", "x".repeat(61)]) {
      expect((await send("POST", "/task-saved-views", { token, body: { name, query: "" } })).statusCode).toBe(400);
    }
  });

  test("deleting one that is gone or not theirs is a 404", async () => {
    fakeSupabase({ [VIEWS]: [200, []] });
    expect((await send("DELETE", `/task-saved-views/${TASK}`, { token })).statusCode).toBe(404);
  });
});
