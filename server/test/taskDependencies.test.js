import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [TASK, BLOCKER, LINK] = ["b1", "b2", "c1"].map(id);
const LINKS = "/rest/v1/dc_task_dependencies";
const RPC = "/rest/v1/rpc/dc_task_add_dependency";

const token = await makeToken();
const add = (body) => send("POST", `/tasks/${TASK}/dependencies`, { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("every address needs a login", async () => {
  fakeSupabase();
  for (const [method, url] of [
    ["GET", `/tasks/${TASK}/dependencies`], ["POST", `/tasks/${TASK}/dependencies`], ["DELETE", `/task-dependencies/${LINK}`],
  ]) {
    expect((await send(method, url)).statusCode, `${method} ${url}`).toBe(401);
  }
});

test("gives what blocks the task and what it blocks, without tasks the user may not see", async () => {
  const task = { id: BLOCKER, key: "DC-2", title: "Copy", status: "todo" };
  const calls = fakeSupabase({ [LINKS]: [200, [{ id: LINK, task }, { id: id("c2"), task: null }]] });
  expect((await send("GET", `/tasks/${TASK}/dependencies`, { token })).json()).toEqual({
    blocked_by: [{ id: LINK, task }],
    blocking: [{ id: LINK, task }],
  });
  const [blockedBy, blocking] = calls.map((call) => new URL(call.path, "http://supabase").searchParams);
  expect([blockedBy.get("task_id"), blocking.get("depends_on_id")]).toEqual([`eq.${TASK}`, `eq.${TASK}`]);
});

describe("adding", () => {
  test("goes through the database function", async () => {
    const calls = fakeSupabase({ [RPC]: [200, null] });
    expect((await add({ depends_on_id: BLOCKER })).statusCode).toBe(201);
    expect(calls.at(-1).body).toEqual({ p_task_id: TASK, p_depends_on_id: BLOCKER });
  });

  test.each(["Would create a loop: DC-1 -> DC-2 -> DC-1", "That dependency already exists.", "You cannot change this task."])(
    "the message of the database reaches the user: %s",
    async (message) => {
      fakeSupabase({ [RPC]: [400, { code: "P0001", message, details: null }] });
      const res = await add({ depends_on_id: BLOCKER });
      expect([res.statusCode, res.json().error]).toEqual([400, message]);
    },
  );

  test("without a task is a 400", async () => {
    fakeSupabase();
    expect((await add({})).statusCode).toBe(400);
  });
});

test("removing a link works, and removing no row is a 404", async () => {
  fakeSupabase({ [LINKS]: [200, [{ id: LINK }]] });
  expect((await send("DELETE", `/task-dependencies/${LINK}`, { token })).json()).toEqual({ success: true });
  fakeSupabase({ [LINKS]: [200, []] });
  expect((await send("DELETE", `/task-dependencies/${LINK}`, { token })).statusCode).toBe(404);
});
