import { generateKeyPair } from "jose";
import { beforeEach, describe, expect, test, vi } from "vitest";

import { checkConnection } from "../lib/socket";
import { catchMessages } from "./catchMessages";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, OTHER, TASK, ITEM] = ["a1", "a2", "b1", "c1"].map(id);
const PROFILES = "/rest/v1/dc_profiles";
const TASKS = "/rest/v1/dc_tasks";
const COMMENTS = "/rest/v1/dc_task_comments";
const BULK = "/rest/v1/rpc/dc_task_bulk";
const CURRENT = "/rest/v1/rpc/dc_current_organisation_id";
const TASKS_CHANGED = [[ORGANISATION_ID, "tasks-changed"]];
const NOTIFICATIONS_CHANGED = [[ORGANISATION_ID, "notifications-changed"]];
const SHOOTS_CHANGED = [[ORGANISATION_ID, "shoots-changed"]];
const token = await makeToken();

// The error a browser gets when it connects, or undefined when it may
async function connectWith(auth, join = vi.fn()) {
  const next = vi.fn();
  await checkConnection({ handshake: { auth }, join }, next);
  expect(next).toHaveBeenCalledOnce();
  return next.mock.calls[0][0]?.message;
}

let readMessages;
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  readMessages = catchMessages();
});

describe("a live connection", () => {
  test("is for signed-in team members, each in the room of their organisation", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }] });
    const join = vi.fn();
    expect(await connectWith({ token }, join)).toBeUndefined();
    expect(join.mock.calls).toEqual([[ORGANISATION_ID]]);
  });

  test("is refused without an organisation, and while it is paused", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }], [CURRENT]: [200, null] });
    const join = vi.fn();
    expect(await connectWith({ token }, join)).toBe("Live updates are only for the team.");
    expect(join).not.toHaveBeenCalled();
  });

  test("is refused without a login, and with one that is false or has ended", async () => {
    const calls = fakeSupabase({ [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }] });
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
    [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }],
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
    expect(await readMessages()).toEqual(TASKS_CHANGED);
  });

  test("goes out after a new task, subtask and copy, and a checklist item that becomes a subtask", async () => {
    const SAVED = { id: TASK, key: "DC-1", title: "Banner" };
    const DUE = { due_at: "2026-12-20T13:30:00.000Z", due_has_time: false };
    const row = {
      ...SAVED, ...DUE, priority: "high", assignees: [], blocked_by: [], task_followers: [],
      task_assignees: [{ team_member_id: ME, created_at: "2026-12-01T00:00:00Z" }], sm_project_id: OTHER,
    };
    const answers = {
      [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }],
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
      fakeSupabase(answers);
      // The task to copy has no subtasks
      const answer = globalThis.fetch;
      vi.stubGlobal("fetch", (input, options) =>
        String(input).includes("parent_id=eq.") ? Response.json([]) : answer(input, options),
      );
      expect((await send("POST", address, { token, body })).statusCode, address).toBe(201);
      expect(await readMessages(), address).toEqual(TASKS_CHANGED);
    }
  });

  test("goes out when a project or a team member is deleted, because their tasks change", async () => {
    fakeSupabase({
      [PROFILES]: [200, { team_members: memberWith(ME, "Admin") }],
      "/rest/v1/rpc/dc_fetch_admins": [200, [{ id: ME }]],
      "/rest/v1": [200, [{ id: TASK }]],
    });
    for (const address of ["/projects/sm", "/projects/dev", "/projects/other", "/team-members"]) {
      expect((await send("DELETE", `${address}/${TASK}`, { token })).statusCode, address).toBe(200);
      expect(await readMessages(), address).toEqual(TASKS_CHANGED);
    }
  });

  test("goes out when only some of the tasks could be deleted", async () => {
    fakeSupabase(OK);
    expect((await send("DELETE", "/tasks", { token, body: { ids: [TASK, OTHER] } })).statusCode).toBe(404);
    expect(await readMessages()).toEqual(TASKS_CHANGED);
  });

  test("does not go out after a change that was refused or failed", async () => {
    fakeSupabase({
      [PROFILES]: [200, { team_member_id: ME, team_members: memberWith(ME, "Admin") }],
      [TASKS]: [200, []],
      [COMMENTS]: [200, []],
      [BULK]: [200, [{ task_id: TASK, ok: false, error: "No." }]],
      "/rest/v1/rpc/dc_fetch_admins": [200, []],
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
    expect(await readMessages()).toEqual([]);
  });

  test("tells open pages about new notifications after leads got an owner, but not after other bulk changes", async () => {
    const lead = { id: ITEM, name: "Asha" };
    const form = { name: "Asha", phone: "9876543210", owner_id: OTHER, source: "event", stage: "junk", lost_reason: "other" };
    const owner = { ids: [ITEM], action: "owner", value: OTHER };
    const changesOfLeads = [
      ["POST", "/leads", form, [lead], 1],
      ["PUT", `/leads/${ITEM}`, form, [lead], 1],
      ["PUT", `/leads/${ITEM}/owner`, { owner_id: OTHER }, [lead], 1],
      ["PUT", "/leads/bulk", owner, 1, 1],
      ["PUT", "/leads/bulk", { ids: [ITEM], action: "tag", value: "vip" }, 1, 0],
      ["POST", "/leads/import", { rows: [{ row_number: 1, name: "Asha", phone: "9876543210", service_interest: [] }] }, [lead], 1],
    ];
    for (const [method, address, body, saved, times] of changesOfLeads) {
      fakeSupabase({
        [PROFILES]: [200, { team_members: memberWith(ME, "Admin") }],
        "POST /rest/v1/dc_leads": [201, lead],
        "/rest/v1": [200, saved],
      });
      const answer = await send(method, address, { token, body });
      expect(answer.statusCode, `${address} ${answer.body}`).toBeLessThan(300);
      expect(await readMessages(), address).toEqual(times ? NOTIFICATIONS_CHANGED : []);
    }
  });

  test("tells open pages about new notifications after a change of a plan or its content, and about every changed shoot", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-03-10T03:40:00Z") });
    const slot = { shoot_date: "2026-03-11", start_time: "10:00", end_time: "11:00" };
    const saved = { id: ITEM, ...slot, status: "booked", manager_id: ME, shoot_incharge_id: ME, team: [] };
    const plan = { client_id: ITEM, plan_name: "July", shoot_date: "2026-07-10", manager_id: ME, shoot_incharge_id: ME,
      reels_count: 1, images_count: 0, carousels_count: 0 };
    const lasting = await makeToken({ expires: "10 years" }); // the test changes the clock
    const changesOfPlans = [
      ["POST", "/production-plans", plan],
      ["PUT", `/production-plans/${ITEM}`, plan],
      ["PUT", `/production-plans/contents/${ITEM}`, { client_approval: "rejected" }],
      ["POST", "/production-plans/assignments", { production_plan_id: ITEM, member_id: OTHER }],
      ["POST", "/shoot-bookings", slot],
      ["PUT", `/shoot-bookings/${ITEM}`, { ...slot, notes: "Lights" }],
      ["PUT", `/shoot-bookings/${ITEM}/status`, { status: "cancelled" }],
      ["PUT", `/shoot-bookings/${ITEM}/status`, { status: "completed" }],
      ["DELETE", `/shoot-bookings/${ITEM}`],
    ];
    for (const [method, address, body] of changesOfPlans) {
      const isClient = method === "POST" && address === "/shoot-bookings";
      const login = isClient
        ? { client_id: ITEM, team_members: null, clients: { is_active: true } }
        : { team_members: memberWith(ME, "Admin") };
      fakeSupabase({
        [PROFILES]: [200, [login]],
        "/rest/v1/rpc/dc_fetch_shoot_busy_slots": [200, []],
        "/rest/v1/rpc/dc_fetch_admins": [200, []],
        "/rest/v1": [200, [saved]],
      });
      const answer = await send(method, address, { token: lasting, body });
      expect(answer.statusCode, `${address} ${answer.body}`).toBeLessThan(300);
      expect(await readMessages(), address).toEqual(address.startsWith("/shoot-bookings") ? SHOOTS_CHANGED : NOTIFICATIONS_CHANGED);
    }
    vi.useRealTimers();
  });

  test("does not go out after a checklist item or a read mark", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_member_id: ME, team_members: { id: ME } }], "/rest/v1": [200, [{ id: ITEM }]] });
    const quiet = [
      ["PUT", `/task-checklist-items/${ITEM}`, { is_done: true }],
      ["PUT", `/tasks/${TASK}/last-read`],
    ];
    for (const [method, address, body] of quiet) {
      expect((await send(method, address, { token, body })).statusCode).toBe(200);
    }
    expect(await readMessages()).toEqual([]);
  });
});
