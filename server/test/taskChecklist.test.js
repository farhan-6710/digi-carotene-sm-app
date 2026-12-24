import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, TASK, SUBTASK, ITEM] = ["a1", "b1", "b2", "c1"].map(id);

const ITEMS = "/rest/v1/dc_task_checklist_items";
const PROFILES = "/rest/v1/dc_profiles";
const me = { [PROFILES]: [200, { team_member_id: ME }] };
const saved = { ...me, [ITEMS]: [200, [{ id: ITEM }]] };
const nothingChanged = { ...me, [ITEMS]: [200, []] };

const token = await makeToken();
const find = (calls, method, path) => calls.filter((call) => call.method === method && call.path.startsWith(path));
const add = (body) => send("POST", `/tasks/${TASK}/checklist`, { token, body });
const change = (body) => send("PUT", `/task-checklist-items/${ITEM}`, { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("every address needs a login", async () => {
  fakeSupabase();
  for (const [method, url] of [
    ["GET", `/tasks/${TASK}/checklist`], ["POST", `/tasks/${TASK}/checklist`], ["PUT", `/task-checklist-items/${ITEM}`],
    ["DELETE", `/task-checklist-items/${ITEM}`], ["POST", `/task-checklist-items/${ITEM}/subtask`],
  ]) {
    expect((await send(method, url)).statusCode, `${method} ${url}`).toBe(401);
  }
});

test("the items of a task come in their order", async () => {
  const calls = fakeSupabase({ [ITEMS]: [200, [{ id: ITEM }]] });
  expect((await send("GET", `/tasks/${TASK}/checklist`, { token })).json()).toEqual([{ id: ITEM }]);
  expect(calls.at(-1).path).toContain(`task_id=eq.${TASK}&order=sort_order.asc`);
});

describe("adding an item", () => {
  test("belongs to the signed-in member, whatever the request says", async () => {
    const calls = fakeSupabase(saved);
    const body = { title: "  Call  ", sort_order: 1024, created_by: SUBTASK, done_by: SUBTASK, is_done: true };
    expect((await add(body)).statusCode).toBe(201);
    expect(find(calls, "POST", ITEMS)[0].body).toEqual({
      task_id: TASK, title: "Call", sort_order: 1024, created_by: ME,
    });
  });

  test("only a teammate can", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: null }] });
    expect((await add({ title: "Call", sort_order: 1 })).statusCode).toBe(403);
  });

  test("when the database refuses, the answer says so in plain words", async () => {
    fakeSupabase({ ...me, [ITEMS]: [403, { code: "42501", message: "row-level security", details: null }] });
    const res = await add({ title: "Call", sort_order: 1 });
    expect([res.statusCode, res.json().error]).toEqual([403, "You don't have permission to do that."]);
  });

  test.each([
    [{ sort_order: 1 }, "Enter a title."],
    [{ title: "   " }, "Enter a title."],
    [{ title: "x".repeat(301) }, "An item can have at most 300 characters."],
    [{ title: "Call", sort_order: "1" }, "The request is not valid."],
  ])("refuses %j", async (body, error) => {
    const calls = fakeSupabase(saved);
    const res = await add(body);
    expect([res.statusCode, res.json().error]).toEqual([400, error]);
    expect(find(calls, "POST", ITEMS)).toHaveLength(0);
  });

  test("300 characters are fine, without the spaces around them", async () => {
    fakeSupabase(saved);
    expect((await add({ title: ` ${"😀".repeat(300)} ` })).statusCode).toBe(201);
  });
});

describe("changing an item", () => {
  test("ticking saves who did it and when, and unticking clears both", async () => {
    const calls = fakeSupabase(saved);
    await change({ is_done: true, done_by: SUBTASK });
    await change({ is_done: false });
    const [ticked, unticked] = find(calls, "PATCH", ITEMS).map((call) => call.body);
    expect(ticked).toEqual({ is_done: true, done_by: ME, done_at: expect.any(String) });
    expect(unticked).toEqual({ is_done: false, done_by: null, done_at: null });
  });

  test("renaming and moving change nothing else", async () => {
    const calls = fakeSupabase(saved);
    await change({ title: " New " });
    await change({ sort_order: 12.5 });
    expect(find(calls, "PATCH", ITEMS).map((call) => call.body)).toEqual([{ title: "New" }, { sort_order: 12.5 }]);
  });

  test.each([[{}], [{ title: "" }], [{ is_done: "yes" }], [{ sort_order: null }]])("refuses %j", async (body) => {
    fakeSupabase(saved);
    expect((await change(body)).statusCode).toBe(400);
  });

  test("changing or deleting no row is a 404", async () => {
    fakeSupabase(nothingChanged);
    expect((await change({ title: "New" })).statusCode).toBe(404);
    expect((await send("DELETE", `/task-checklist-items/${ITEM}`, { token })).statusCode).toBe(404);
  });

  test("deletes an item", async () => {
    fakeSupabase(saved);
    expect((await send("DELETE", `/task-checklist-items/${ITEM}`, { token })).json()).toEqual({ success: true });
  });
});

describe("turning an item into a subtask", () => {
  const item = { id: ITEM, title: "Call", task: { id: TASK, due_at: "2026-12-20T13:30:00+00:00", due_has_time: false } };
  const SUBTASK_ROW = { id: SUBTASK, key: "DC-9", title: "Call" };
  const answers = {
    ...me,
    [`GET ${ITEMS}`]: [200, [item]],
    [`DELETE ${ITEMS}`]: [200, [{ id: ITEM }]],
    "POST /rest/v1/dc_tasks": [201, SUBTASK_ROW],
    "/rest/v1/dc_task_assignees": [200, []],
  };
  const turn = () => send("POST", `/task-checklist-items/${ITEM}/subtask`, { token });

  test("creates it for the member, medium and due with the task, and then removes the item", async () => {
    const calls = fakeSupabase(answers);
    const res = await turn();
    expect([res.statusCode, res.json()]).toEqual([201, { ...SUBTASK_ROW, item_removed: true }]);

    const [created] = find(calls, "POST", "/rest/v1/dc_tasks");
    expect(created.body).toMatchObject({
      title: "Call", priority: "medium", parent_id: TASK, created_by_team_member_id: ME, status: "todo",
      due_at: item.task.due_at, due_has_time: false,
    });
    expect(find(calls, "POST", "/rest/v1/dc_task_assignees")[0].body).toEqual([{ task_id: SUBTASK, team_member_id: ME }]);
    expect(calls.indexOf(created)).toBeLessThan(calls.indexOf(find(calls, "DELETE", ITEMS)[0]));
  });

  test("keeps the item when the subtask can't be created", async () => {
    const refused = [400, { code: "P0001", message: "No.", details: null }];
    const calls = fakeSupabase({ ...answers, "POST /rest/v1/dc_tasks": refused });
    expect((await turn()).statusCode).toBe(400);
    expect(find(calls, "DELETE", ITEMS)).toHaveLength(0);
  });

  test.each([[[200, []]], [[500, { message: "down", code: "XX000", details: null }]]])(
    "says so when only the item could not be removed: %j",
    async (answer) => {
      fakeSupabase({ ...answers, [`DELETE ${ITEMS}`]: answer });
      const res = await turn();
      expect([res.statusCode, res.json().item_removed]).toEqual([201, false]);
    },
  );

  test("an item of someone else is a 404", async () => {
    fakeSupabase(nothingChanged);
    expect((await turn()).statusCode).toBe(404);
  });
});
