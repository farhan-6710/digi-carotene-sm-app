import { generateKeyPair } from "jose";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { checkConnection, io } from "../lib/socket";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, OTHER, TASK, ITEM] = ["a1", "a2", "b1", "c1"].map(id);
const PROFILES = "/rest/v1/dc_profiles";
const TASKS = "/rest/v1/dc_tasks";
const COMMENTS = "/rest/v1/dc_task_comments";
const BULK = "/rest/v1/rpc/dc_task_bulk";
const token = await makeToken();

// The error a browser gets when it connects, or undefined when it may
async function connectWith(auth) {
  const next = vi.fn();
  await checkConnection({ handshake: { auth } }, next);
  expect(next).toHaveBeenCalledOnce();
  return next.mock.calls[0][0]?.message;
}

let sent;
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  sent = vi.spyOn(io, "emit").mockClear();
});

describe("a live connection", () => {
  test("is for signed-in team members", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: ME }] });
    expect(await connectWith({ token })).toBeUndefined();
  });

  test("is refused without a login, and with one that is false or has ended", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, { team_member_id: ME }] });
    const stranger = await generateKeyPair("ES256");
    const old = await makeToken({ expires: new Date(Date.now() - 60_000) });
    for (const bad of [undefined, "nonsense", { a: 1 }, old, await makeToken({ key: stranger.privateKey })]) {
      expect(await connectWith({ token: bad })).toBe("Sign in to continue.");
    }
    expect(calls).toHaveLength(0);
  });

  test("is refused for a client", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: null }] });
    expect(await connectWith({ token })).toBe("Live updates are only for the team.");
  });

  test("says nothing about the reason when the check itself fails", async () => {
    fakeSupabase({ [PROFILES]: [400, { code: "XX000", message: "raw text", details: null }] });
    expect(await connectWith({ token })).toBe("Something went wrong. Please try again.");
  });
});

describe("the live message", () => {
  const OK = {
    [PROFILES]: [200, { team_member_id: ME }],
    [TASKS]: [200, [{ id: TASK }]],
    [COMMENTS]: [200, [{ id: TASK }]],
    [BULK]: [200, [{ task_id: TASK, ok: true }, { task_id: OTHER, ok: false, error: "No." }]],
  };
  const changes = [
    ["PUT", `/tasks/${TASK}`, { title: "New" }],
    ["DELETE", `/tasks/${TASK}`],
    ["DELETE", "/tasks", { ids: [TASK] }],
    ["PUT", `/tasks/${TASK}/status`, { action: "start" }],
    ["PUT", `/tasks/${TASK}/due`, { due_at: "2026-12-20T13:30:00.000Z", due_has_time: false }],
    ["PUT", "/tasks/bulk", { ids: [TASK, OTHER], action: "priority", values: { priority: "high" } }],
    ["POST", `/tasks/${TASK}/comments`, { body: "Hi" }],
    ["PUT", `/task-comments/${TASK}`, { body: "Hi" }],
    ["DELETE", `/task-comments/${TASK}`],
  ];

  test.each(changes)("goes out once, without any content, after %s %s", async (method, address, body) => {
    fakeSupabase(OK);
    expect((await send(method, address, { token, body })).statusCode).toBeLessThan(300);
    expect(sent.mock.calls).toEqual([["tasks-changed"]]);
  });

  test("goes out after a new task, subtask and copy, and a checklist item that becomes a subtask", async () => {
    const SAVED = { id: TASK, key: "DC-1", title: "Banner" };
    const DUE = { due_at: "2026-12-20T13:30:00.000Z", due_has_time: false };
    const row = {
      ...SAVED, ...DUE, priority: "high", assignees: [], blocked_by: [], task_followers: [],
      task_assignees: [{ team_member_id: ME, created_at: "2026-12-01T00:00:00Z" }], sm_project_id: OTHER,
    };
    const answers = {
      [PROFILES]: [200, { team_member_id: ME }],
      [`POST ${TASKS}`]: [201, SAVED],
      [`GET ${TASKS}`]: [200, row],
      "/rest/v1/dc_task_checklist_items": [200, { id: ITEM, title: "Call", task: { id: TASK, ...DUE } }],
      "/rest/v1": [200, []],
    };
    const form = { title: "Banner", priority: "high", ...DUE, assignee_ids: [ME] };
    const requests = [
      ["/tasks", { ...form, sm_project_id: OTHER }],
      [`/tasks/${TASK}/subtasks`, form],
      [`/task-checklist-items/${ITEM}/subtask`, undefined],
      [`/tasks/${TASK}/copy`, undefined],
    ];
    for (const [address, body] of requests) {
      sent.mockClear();
      fakeSupabase(answers);
      // The task to copy has no subtasks
      const answer = globalThis.fetch;
      vi.stubGlobal("fetch", (input, options) =>
        String(input).includes("parent_id=eq.") ? Response.json([]) : answer(input, options),
      );
      expect((await send("POST", address, { token, body })).statusCode, address).toBe(201);
      expect(sent.mock.calls, address).toEqual([["tasks-changed"]]);
    }
  });

  test("goes out when a project or a team member is deleted, because their tasks change", async () => {
    fakeSupabase({
      [PROFILES]: [200, { team_members: { id: ME, team_role: "admin" } }],
      "GET /rest/v1/dc_team_members": [200, [{ id: ME }]],
      "/rest/v1": [200, [{ id: TASK }]],
    });
    for (const address of ["/projects/sm", "/projects/dev", "/projects/other", "/team-members"]) {
      sent.mockClear();
      expect((await send("DELETE", `${address}/${TASK}`, { token })).statusCode, address).toBe(200);
      expect(sent.mock.calls, address).toEqual([["tasks-changed"]]);
    }
  });

  test("goes out when only some of the tasks could be deleted", async () => {
    fakeSupabase(OK);
    expect((await send("DELETE", "/tasks", { token, body: { ids: [TASK, OTHER] } })).statusCode).toBe(404);
    expect(sent).toHaveBeenCalledOnce();
  });

  test("does not go out after a change that was refused or failed", async () => {
    fakeSupabase({
      [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME, team_role: "admin" } }],
      [TASKS]: [200, []],
      [COMMENTS]: [200, []],
      [BULK]: [200, [{ task_id: TASK, ok: false, error: "No." }]],
      "/rest/v1/rpc": [400, { code: "P0001", message: "Not allowed.", details: null }],
      "/rest/v1": [200, []],
    });
    for (const [method, address, body] of changes) {
      const isBulk = address === "/tasks/bulk"; // it answers for each task
      expect((await send(method, address, { token, body })).statusCode >= 400 || isBulk, address).toBe(true);
    }
    for (const address of ["/projects/sm", "/projects/dev", "/projects/other", "/team-members"]) {
      expect((await send("DELETE", `${address}/${TASK}`, { token })).statusCode).toBe(404);
    }
    expect(sent).not.toHaveBeenCalled();
  });

  test("does not go out after a checklist item, a read mark or a file", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: ME }], "/rest/v1": [200, [{ id: ITEM }]] });
    const quiet = [
      ["PUT", `/task-checklist-items/${ITEM}`, { is_done: true }],
      ["PUT", `/tasks/${TASK}/last-read`],
      ["DELETE", `/task-attachments/${ITEM}`],
    ];
    for (const [method, address, body] of quiet) {
      expect((await send(method, address, { token, body })).statusCode).toBe(200);
    }
    expect(sent).not.toHaveBeenCalled();
  });
});
