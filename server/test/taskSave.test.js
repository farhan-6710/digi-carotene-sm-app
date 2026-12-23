import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, BINA, BOSS, ADMIN, TASK, PROJECT, CLIENT] = ["a1", "a2", "a3", "a4", "a5", "b1", "c1", "e1"].map(id);

const TASKS = "/rest/v1/tasks";
const ASSIGNEES = "/rest/v1/task_assignees";
const FOLLOWERS = "/rest/v1/task_followers";
const NOTIFICATIONS = "/rest/v1/notifications";
const PROFILES = "/rest/v1/profiles";
const MEMBERS = "/rest/v1/team_members";

const STALE = "Someone else updated this. Reload the page and try again.";
const DENIED = "You can delete only tasks you raised that are still To do.";
const DUE = { due_at: "2026-12-20T13:30:00.000Z", due_has_time: false };
const FORM = {
  title: "  Banner ", description: "  ", priority: "high", type: "design", client_visible: false, ...DUE,
  sm_project_id: PROJECT, dev_project_id: null, other_project_id: null, assignee_ids: [ASHA, BINA], follower_ids: [ASHA, BOSS],
};
const SAVED = { id: TASK, key: "DC-1", title: "Banner" };
const FULL_ROW = {
  ...SAVED, priority: "high", due_at: DUE.due_at, created_by_team_member_id: ME, created_by: { id: ME, member_name: "Ravi" },
  sm_project: { id: PROJECT, project_name: "Summer", manager_id: BOSS, manager: null, clients: null },
  client_id: null, client: null, blocked_by: [],
  task_followers: [], task_assignees: [{ team_member_id: ASHA, client_id: null }, { team_member_id: ME, client_id: null }],
};
const ANSWERS = {
  [PROFILES]: [200, { team_member_id: ME }],
  [MEMBERS]: [200, [{ id: ADMIN }]],
  [`POST ${TASKS}`]: [201, SAVED],
  [`GET ${TASKS}`]: [200, FULL_ROW],
  [`GET ${ASSIGNEES}?select=team_member_id&task_id=eq.${TASK}&team_member_id=not.is.null`]: [200, []],
  [`GET ${ASSIGNEES}?select=client_id`]: [200, []],
  [`GET ${ASSIGNEES}`]: [200, [{ team_member_id: ASHA }, { team_member_id: BINA }]],
  [`GET ${FOLLOWERS}`]: [200, []],
};

const token = await makeToken();
const find = (calls, method, path) => calls.filter((call) => call.method === method && call.path.startsWith(path));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("a new task", () => {
  test("is saved with clean values, by the person who is signed in", async () => {
    const calls = fakeSupabase(ANSWERS);
    const res = await send("POST", "/tasks", { token, body: { ...FORM, created_by_team_member_id: BOSS, status: "done" } });
    expect([res.statusCode, res.json()]).toEqual([201, SAVED]);
    expect(find(calls, "POST", TASKS)[0].body).toEqual({
      title: "Banner", description: null, priority: "high", type: "design", client_visible: false, ...DUE,
      sm_project_id: PROJECT, dev_project_id: null, other_project_id: null, status: "todo",
      assigned_to_team_member_id: ASHA, client_id: null, created_by_team_member_id: ME,
    });
  });

  test("gets its assignees, and followers who are not assigned", async () => {
    const calls = fakeSupabase(ANSWERS);
    await send("POST", "/tasks", { token, body: FORM });
    expect(find(calls, "POST", ASSIGNEES)[0].body.map((row) => row.team_member_id)).toEqual([ASHA, BINA]);
    expect(find(calls, "POST", FOLLOWERS)[0].body).toEqual([{ task_id: TASK, team_member_id: BOSS }]);
  });

  test("saves someone who was picked twice only once", async () => {
    const calls = fakeSupabase(ANSWERS);
    await send("POST", "/tasks", { token, body: { ...FORM, assignee_ids: [ASHA, ASHA] } });
    expect(find(calls, "POST", ASSIGNEES)[0].body).toEqual([{ task_id: TASK, team_member_id: ASHA }]);
  });

  test("tells the assignees, the project manager and the admins, not the creator", async () => {
    const calls = fakeSupabase(ANSWERS);
    await send("POST", "/tasks", { token, body: FORM });
    const [{ body }] = find(calls, "POST", NOTIFICATIONS);
    expect(body.map((row) => row.recipient_team_member_id)).toEqual([ASHA, BOSS, ADMIN]);
    expect(body[0]).toMatchObject({
      notification_type: "task", title: "New task", related_id: TASK,
      message: "Ravi raised “Banner” on Summer (High priority · due 20 Dec 2026, 7:00 PM).",
    });
  });

  test("saves its notifications as unread, without reading them back", async () => {
    const calls = fakeSupabase(ANSWERS);
    await send("POST", "/tasks", { token, body: FORM });
    const [call] = find(calls, "POST", NOTIFICATIONS);
    expect(call.body.map((row) => row.status)).toEqual(["unread", "unread", "unread"]);
    // The sender may not see the notifications of others, so asking for them would fail
    expect(new URL(call.path, "http://supabase").searchParams.has("select")).toBe(false);
  });

  test("cuts a notification that is too long, because the task is already saved", async () => {
    const calls = fakeSupabase({ ...ANSWERS, [`GET ${TASKS}`]: [200, { ...FULL_ROW, title: "a".repeat(5000) }] });
    expect((await send("POST", "/tasks", { token, body: FORM })).statusCode).toBe(201);
    expect(find(calls, "POST", NOTIFICATIONS)[0].body[0].message).toHaveLength(2000);
  });

  test("stays saved when the notifications fail", async () => {
    fakeSupabase({ ...ANSWERS, [NOTIFICATIONS]: [500, { message: "down" }] });
    expect((await send("POST", "/tasks", { token, body: FORM })).statusCode).toBe(201);
  });

  test("goes away again when its people can't be saved", async () => {
    const calls = fakeSupabase({ ...ANSWERS, [`POST ${ASSIGNEES}`]: [403, { code: "42501", message: "rls" }] });
    expect((await send("POST", "/tasks", { token, body: FORM })).statusCode).toBe(403);
    expect(find(calls, "DELETE", `${TASKS}?id=eq.${TASK}`)).toHaveLength(1);
  });

  test.each([
    [{ sm_project_id: null }, "Select a project."],
    [{ dev_project_id: PROJECT }, "A task can belong to only one project."],
    [{ sm_project_id: "x" }, "Pick a project from the list."],
    [{ title: " " }, "Enter a title."],
    [{ priority: "huge" }, "Pick a priority from the list."],
    [{ type: "x" }, "Pick a type from the list."],
    [{ due_at: "tomorrow" }, "Select a valid due time."],
    [{ due_at: undefined }, "Select a valid due time."],
    [{ assignee_ids: [] }, "Assign the task to at least one teammate."],
    [{ assignee_ids: ["x"] }, "Pick people from the list."],
  ])("with %j is refused", async (values, error) => {
    const calls = fakeSupabase(ANSWERS);
    const res = await send("POST", "/tasks", { token, body: { ...FORM, ...values } });
    expect([res.statusCode, res.json().error]).toEqual([400, error]);
    expect(find(calls, "POST", TASKS)).toHaveLength(0);
  });

  test("needs a teammate", async () => {
    fakeSupabase({ ...ANSWERS, [PROFILES]: [200, { team_member_id: null }] });
    expect((await send("POST", "/tasks", { token, body: FORM })).statusCode).toBe(403);
  });
});

describe("a new subtask", () => {
  const body = { title: "Draft", priority: "medium", ...DUE, assignee_ids: [ASHA] };

  test("goes under its task without a project of its own, and tells nobody", async () => {
    const calls = fakeSupabase({ ...ANSWERS, [`GET ${TASKS}`]: [200, { id: TASK }] });
    expect((await send("POST", `/tasks/${TASK}/subtasks`, { token, body: { ...body, sm_project_id: PROJECT } })).statusCode).toBe(201);
    const [{ body: saved }] = find(calls, "POST", TASKS);
    expect(saved).toMatchObject({ parent_id: TASK, title: "Draft", assigned_to_team_member_id: ASHA, status: "todo" });
    expect(saved).not.toHaveProperty("sm_project_id");
    expect(find(calls, "POST", NOTIFICATIONS)).toHaveLength(0);
  });

  test("needs a teammate on it, and a task above it", async () => {
    fakeSupabase({ ...ANSWERS, [`GET ${TASKS}`]: [200, []] });
    const empty = await send("POST", `/tasks/${TASK}/subtasks`, { token, body: { ...body, assignee_ids: [] } });
    expect(empty.json().error).toBe("Assign the subtask to at least one teammate.");
    expect((await send("POST", `/tasks/${TASK}/subtasks`, { token, body })).statusCode).toBe(404);
  });
});

describe("changing a task", () => {
  const UPDATED = { ...ANSWERS, [`PATCH ${TASKS}`]: [200, [{ id: TASK }]] };
  const put = (body) => send("PUT", `/tasks/${TASK}`, { token, body });

  test("saves only what was sent, and only the version that was open", async () => {
    const calls = fakeSupabase(UPDATED);
    expect((await put({ priority: "low", version: 3, status: "done" })).statusCode).toBe(200);
    const [call] = find(calls, "PATCH", TASKS);
    expect(call.body).toEqual({ priority: "low" });
    expect(call.path).toContain("version=eq.3");
    expect(find(calls, "GET", ASSIGNEES)).toHaveLength(0);
  });

  test("trims the title and saves an empty description as nothing", async () => {
    const calls = fakeSupabase(UPDATED);
    expect((await put({ title: " Fix ", description: "  " })).statusCode).toBe(200);
    expect(find(calls, "PATCH", TASKS)[0].body).toEqual({ title: "Fix", description: null });
  });

  test("keeps its first teammate on the task itself", async () => {
    const calls = fakeSupabase(UPDATED);
    expect((await put({ assignee_ids: [BINA, ASHA] })).statusCode).toBe(200);
    expect(find(calls, "PATCH", TASKS)[0].body).toEqual({ assigned_to_team_member_id: BINA, client_id: null });
  });

  test("can assign it to only a client", async () => {
    const calls = fakeSupabase(UPDATED);
    expect((await put({ assignee_ids: [], client_assignee_ids: [CLIENT] })).statusCode).toBe(200);
    expect(find(calls, "PATCH", TASKS)[0].body).toEqual({ assigned_to_team_member_id: null, client_id: CLIENT });
    expect(find(calls, "POST", ASSIGNEES).map((call) => call.body)).toEqual([[{ task_id: TASK, client_id: CLIENT }]]);
  });

  test("with nothing sent saves nothing", async () => {
    const calls = fakeSupabase(UPDATED);
    expect((await put({})).statusCode).toBe(200);
    expect(calls).toHaveLength(0);
  });

  test("with an old version changes nothing, also not the people", async () => {
    const calls = fakeSupabase({ ...ANSWERS, [`PATCH ${TASKS}`]: [200, []] });
    const res = await put({ ...FORM, version: 1 });
    expect([res.statusCode, res.json().error]).toEqual([409, STALE]);
    expect(calls.filter((call) => ["POST", "DELETE"].includes(call.method))).toHaveLength(0);
  });

  test("adds new people before it takes off the others", async () => {
    const calls = fakeSupabase({
      ...UPDATED,
      [`GET ${ASSIGNEES}?select=team_member_id&task_id=eq.${TASK}&team_member_id=not.is.null`]: [200, [{ team_member_id: BOSS }]],
      [`DELETE ${ASSIGNEES}`]: [200, [{ team_member_id: BOSS }]],
    });
    expect((await put({ assignee_ids: [ASHA] })).statusCode).toBe(200);
    const writes = calls.filter((call) => call.path.startsWith(ASSIGNEES) && call.method !== "GET");
    expect(writes.map((call) => call.method)).toEqual(["POST", "DELETE"]);
  });

  test("is not a success when someone could not be taken off", async () => {
    fakeSupabase({
      ...UPDATED,
      [`GET ${FOLLOWERS}`]: [200, [{ team_member_id: BOSS }]],
      [`DELETE ${FOLLOWERS}`]: [200, []],
    });
    expect((await put({ follower_ids: [] })).statusCode).toBe(409);
  });

  test("can't leave it without a project or a teammate", async () => {
    fakeSupabase(UPDATED);
    expect((await put({ sm_project_id: null })).json().error).toBe("Select a project.");
    expect((await put({ assignee_ids: [] })).json().error).toBe("Assign the task to at least one teammate.");
  });

  test("a broken id is a 404", async () => {
    fakeSupabase();
    expect((await send("PUT", "/tasks/x", { token, body: {} })).statusCode).toBe(404);
  });
});

describe("deleting", () => {
  test("a task that was not deleted is a 404", async () => {
    fakeSupabase({ [`DELETE ${TASKS}`]: [200, []] });
    const res = await send("DELETE", `/tasks/${TASK}`, { token });
    expect([res.statusCode, res.json().error]).toEqual([404, DENIED]);
  });

  test("several tasks says so when not all were deleted", async () => {
    fakeSupabase({ [`DELETE ${TASKS}`]: [200, [{ id: TASK }]] });
    const both = await send("DELETE", "/tasks", { token, body: { ids: [TASK, id("b2")] } });
    expect([both.statusCode, both.json().error]).toEqual([404, DENIED]);
    expect((await send("DELETE", "/tasks", { token, body: { ids: [TASK, TASK] } })).statusCode).toBe(200);
    expect((await send("DELETE", "/tasks", { token, body: {} })).statusCode).toBe(400);
  });
});

describe("copying a task", () => {
  const original = {
    ...FULL_ROW, description: null, type: "design", client_visible: true, due_has_time: false, status: "done",
    sm_project_id: PROJECT, dev_project_id: null, other_project_id: null,
    task_assignees: [{ team_member_id: ASHA }], task_followers: [{ team_member_id: BOSS }],
  };
  const subtask = { ...original, title: "Draft", task_assignees: [], assigned_to_team_member_id: null };
  const COPY = {
    // The first match counts, so this goes before the full task for the notifications
    [`GET ${TASKS}?select=id%2Ctitle`]: [200, original],
    ...ANSWERS,
  };
  // The list of subtasks and the one task have almost the same address, so tell them apart here
  const withSubtasks = (answers, subtasks) => {
    const calls = fakeSupabase(answers);
    const answer = globalThis.fetch;
    vi.stubGlobal("fetch", async (input, options) => {
      const res = await answer(input, options);
      return String(input).includes("parent_id=eq.") ? Response.json(subtasks) : res;
    });
    return calls;
  };

  test("starts the copy and its subtasks as To do, and keeps the people", async () => {
    const calls = withSubtasks(COPY, [subtask]);
    const res = await send("POST", `/tasks/${TASK}/copy`, { token });
    expect([res.statusCode, res.json().failed_subtasks]).toEqual([201, 0]);

    const [copy, child] = find(calls, "POST", TASKS).map((call) => call.body);
    expect(copy).toMatchObject({ title: "Copy of Banner", status: "todo", assigned_to_team_member_id: ASHA, client_visible: true, type: "design", sm_project_id: PROJECT });
    // A subtask with no teammate on it goes to whoever is duplicating
    expect(child).toMatchObject({ title: "Draft", status: "todo", parent_id: TASK, assigned_to_team_member_id: ME });
  });

  test("keeps the due time, the followers and the teammates of subtasks", async () => {
    const own = { ...subtask, task_assignees: [{ team_member_id: BINA }], due_at: "2026-12-22T09:00:00+00:00", due_has_time: true };
    const onlyClient = { ...subtask, client_id: CLIENT, task_assignees: [{ team_member_id: null }] };
    const calls = withSubtasks(COPY, [own, onlyClient]);
    await send("POST", `/tasks/${TASK}/copy`, { token });

    const [copy, first, second] = find(calls, "POST", TASKS).map((call) => call.body);
    expect(new Date(copy.due_at)).toEqual(new Date(original.due_at));
    expect(find(calls, "POST", FOLLOWERS)[0].body).toEqual([{ task_id: TASK, team_member_id: BOSS }]);
    expect(first).toMatchObject({ assigned_to_team_member_id: BINA, due_has_time: true });
    expect(new Date(first.due_at)).toEqual(new Date(own.due_at));
    // The client does not come along: the subtask goes to the person who copies
    expect(second).toMatchObject({ assigned_to_team_member_id: ME, client_id: null });
  });

  test("says how many subtasks could not be copied", async () => {
    withSubtasks(COPY, [subtask, subtask]);
    const answer = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) =>
      options.method === "POST" && options.body.includes("parent_id")
        ? Promise.resolve(Response.json({ code: "42501", message: "rls" }, { status: 403 }))
        : answer(input, options),
    );
    const res = await send("POST", `/tasks/${TASK}/copy`, { token });
    expect([res.statusCode, res.json().failed_subtasks]).toEqual([201, 2]);
  });
});
