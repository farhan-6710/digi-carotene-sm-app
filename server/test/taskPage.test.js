import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, TASK, SUBTASK, PROJECT, CLIENT] = ["a1", "a2", "b1", "b2", "c1", "d1"].map(id);

const TASKS = "/rest/v1/tasks";
const PROFILES = "/rest/v1/profiles";
const ACTIVITY = "/rest/v1/task_activity";
const NOT_FOUND = { error: "Task not found." };

const row = (values) => ({
  id: TASK, key: "DC-12", title: "Banner", status: "todo", parent_id: null, reviewer_id: null, version: 4,
  blocked_reason: "Budget", due_at: "2026-12-20T13:30:00+00:00", created_by_team_member_id: ASHA,
  sm_project: { id: PROJECT, project_name: "Summer", manager_id: ASHA, manager: null, clients: null },
  dev_project: null, other_project: null, client_id: null, client: null, assigned_to_team_member_id: null, assigned_to: null,
  task_followers: [], task_assignees: [], blocked_by: [], ...values,
});
const as = (team_role) => ({ [PROFILES]: [200, { team_members: { id: ME, team_role } }] });
const asClient = { [PROFILES]: [200, { client_id: CLIENT, team_members: null, clients: { is_active: true } }] };
const oneTask = (values) => ({ [`${TASKS}?select`]: [200, [row(values)]] });

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, path) => calls.filter((call) => call.path.startsWith(path));

// Answers the subtask when it is asked for, and otherwise the task above it
function fakeSubtask(role, parent) {
  const calls = fakeSupabase({ ...role, ...oneTask(parent) });
  const answerTask = globalThis.fetch;
  vi.stubGlobal("fetch", (input, options) =>
    decodeURIComponent(String(input)).includes(`&id=eq.${SUBTASK}`)
      ? Promise.resolve(Response.json([row({ id: SUBTASK, key: "DC-13", parent_id: TASK, title: "Copy" })]))
      : answerTask(input, options),
  );
  return calls;
}

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("every address needs a login", async () => {
  fakeSupabase();
  for (const [method, url] of [
    ["GET", `/tasks/${TASK}`], ["GET", "/tasks/DC-12"], ["GET", "/tasks/client"], ["POST", "/tasks/by-key"],
    ["GET", `/tasks/${TASK}/subtasks`], ["GET", `/tasks/${TASK}/activity`],
  ]) {
    expect((await send(method, url)).statusCode, `${method} ${url}`).toBe(401);
  }
});

describe("opening a task", () => {
  test("by its id", async () => {
    const calls = fakeSupabase({ ...as("admin"), ...oneTask() });
    const task = (await send("GET", `/tasks/${TASK}`, { token })).json();
    expect(task).toMatchObject({ id: TASK, key: "DC-12", version: 4, blocked_reason: "Budget", parent: null });
    expect(params(callsTo(calls, TASKS)[0]).get("id")).toBe(`eq.${TASK}`);
  });

  test.each(["DC-12", "dc-12"])("by its key, written as %s", async (key) => {
    const calls = fakeSupabase({ ...as("admin"), ...oneTask() });
    expect((await send("GET", `/tasks/${key}`, { token })).json().id).toBe(TASK);
    expect(params(callsTo(calls, TASKS)[0]).get("key")).toBe("eq.DC-12");
  });

  test("a missing or hidden task is a 404", async () => {
    fakeSupabase({ ...as("admin"), [TASKS]: [200, []] });
    const res = await send("GET", "/tasks/DC-99", { token });
    expect([res.statusCode, res.json()]).toEqual([404, NOT_FOUND]);
  });

  test.each(["nonsense", "DC-", "12", "DC-1x"])("the broken address %s is a 404 without a query", async (address) => {
    const calls = fakeSupabase(as("admin"));
    const res = await send("GET", `/tasks/${address}`, { token });
    expect([res.statusCode, res.json()]).toEqual([404, NOT_FOUND]);
    expect(callsTo(calls, TASKS)).toHaveLength(0);
  });

  test("a failed query is an error, not a 404", async () => {
    fakeSupabase({ ...as("admin"), [TASKS]: [500, { message: "down", code: "XX000", details: null }] });
    expect((await send("GET", `/tasks/${TASK}`, { token })).statusCode).toBe(500);
  });
});

describe("who may open a task that the database shows", () => {
  const open = async (role, values) => {
    fakeSupabase({ ...as(role), ...oneTask(values) });
    return (await send("GET", `/tasks/${TASK}`, { token })).statusCode;
  };
  const person = { team_member_id: ME, client_id: null, team_members: null, clients: null };

  test.each(["admin", "manager"])("%s may open any", async (role) => expect(await open(role)).toBe(200));

  test("someone who only works on the project may not", async () => {
    expect(await open("social_media_executive")).toBe(404);
  });

  test.each([
    ["the raiser", { created_by_team_member_id: ME }],
    ["the reviewer", { reviewer_id: ME }],
    ["an assignee", { task_assignees: [person] }],
    ["the assignee of an old task", { assigned_to_team_member_id: ME }],
    ["a follower", { task_followers: [person] }],
    ["the project manager", { sm_project: { id: PROJECT, manager_id: ME, manager: null, clients: null } }],
  ])("%s may", async (_who, values) => expect(await open("social_media_executive", values)).toBe(200));
});

describe("opening a subtask", () => {
  test("comes with the id, key and title of the task above it", async () => {
    fakeSubtask(as("admin"));
    const subtask = (await send("GET", `/tasks/${SUBTASK}`, { token })).json();
    expect(subtask).toMatchObject({ id: SUBTASK, parent_id: TASK, parent: { id: TASK, key: "DC-12", title: "Banner" } });
  });

  test("needs access to the task above it", async () => {
    fakeSubtask(as("social_media_executive"));
    const res = await send("GET", `/tasks/${SUBTASK}`, { token });
    expect([res.statusCode, res.json()]).toEqual([404, NOT_FOUND]);
    fakeSubtask(as("social_media_executive"), { reviewer_id: ME });
    expect((await send("GET", `/tasks/${SUBTASK}`, { token })).statusCode).toBe(200);
  });
});

test("subtasks come oldest first", async () => {
  const calls = fakeSupabase({ ...as("admin"), ...oneTask({ id: SUBTASK, parent_id: TASK }) });
  expect((await send("GET", `/tasks/${TASK}/subtasks`, { token })).json()).toMatchObject([{ id: SUBTASK, version: 4 }]);
  const query = params(callsTo(calls, TASKS)[0]);
  expect([query.get("parent_id"), query.get("order")]).toEqual([`eq.${TASK}`, "created_at.asc,id.asc"]);
});

describe("activity", () => {
  const entry = (values) => ({ id: "x", field: "status", actor: { member_name: "Asha" }, ...values });

  test("comes newest first, with the name of who did it", async () => {
    const calls = fakeSupabase({ [ACTIVITY]: [200, [entry(), entry({ actor: null })]] });
    const entries = (await send("GET", `/tasks/${TASK}/activity`, { token })).json();
    expect(entries.map((item) => item.actor)).toEqual(["Asha", null]);
    expect(params(callsTo(calls, ACTIVITY)[0]).get("order")).toBe("created_at.desc,id.asc");
  });

  test("more than 1,000 entries all arrive", async () => {
    fakeSupabase({ [ACTIVITY]: [200, Array.from({ length: 1000 }, () => entry())] });
    const answerFirst = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) =>
      String(input).includes("offset=1000") ? Promise.resolve(Response.json([entry()])) : answerFirst(input, options),
    );
    expect((await send("GET", `/tasks/${TASK}/activity`, { token })).json()).toHaveLength(1001);
  });
});

describe("tasks by key", () => {
  const find = (keys) => send("POST", "/tasks/by-key", { token, body: { keys } });

  test("leaves out deleted tasks, and those the database does not show", async () => {
    const found = [{ id: TASK, key: "DC-12", title: "Banner", status: "todo" }];
    const calls = fakeSupabase({ [TASKS]: [200, found] });
    expect((await find(["DC-12", "DC-404"])).json()).toEqual(found);
    const query = params(callsTo(calls, TASKS)[0]);
    expect([query.get("key"), query.get("deleted_at")]).toEqual(["in.(DC-12,DC-404)", "is.null"]);
  });

  test("many keys are asked for in groups", async () => {
    const calls = fakeSupabase({ [TASKS]: [200, []] });
    await find(Array.from({ length: 450 }, (_, index) => `DC-${index + 1}`));
    expect(callsTo(calls, TASKS)).toHaveLength(3);
  });

  test.each([[undefined], ["DC-1"], [["DC-1", "x),id.eq.1"]]])("%j is a 400", async (keys) => {
    fakeSupabase();
    expect((await find(keys)).statusCode).toBe(400);
  });
});

describe("a client", () => {
  test("gets the tasks without subtasks, and only what their pages show", async () => {
    const calls = fakeSupabase({ ...asClient, ...oneTask({ waiting_note: "Photos" }) });
    const [task] = (await send("GET", "/tasks/client", { token })).json();
    expect(task).toMatchObject({ id: TASK, title: "Banner", waiting_note: "Photos", projects: { project_name: "Summer" } });
    for (const name of ["version", "blocked_reason", "blocked_by", "reviewer_id", "key"]) expect(task).not.toHaveProperty(name);
    expect(params(callsTo(calls, TASKS)[0]).get("parent_id")).toBe("is.null");
  });

  test("gets the same of one task and of its subtasks", async () => {
    fakeSupabase({ ...asClient, ...oneTask() });
    for (const url of [`/tasks/${TASK}`, `/tasks/${TASK}/subtasks`]) {
      const task = [(await send("GET", url, { token })).json()].flat()[0];
      expect(task).toMatchObject({ id: TASK, title: "Banner" });
      expect(task).not.toHaveProperty("version");
      expect(task).not.toHaveProperty("blocked_by");
    }
  });

  test("can't open a task that the database hides", async () => {
    fakeSupabase({ ...asClient, [TASKS]: [200, []] });
    expect((await send("GET", `/tasks/${TASK}`, { token })).statusCode).toBe(404);
  });

  test("the list is empty for someone who is not a client", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, { client_id: null }] });
    expect((await send("GET", "/tasks/client", { token })).json()).toEqual([]);
    expect(callsTo(calls, TASKS)).toHaveLength(0);
  });
});
