import { beforeAll, describe, expect, test } from "vitest";
import { makeOrganisation } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, signUp, tryAs } from "./testDatabase";

// The rules inside the two functions that change tasks: who may take which step, and what a bulk change answers
const db = await makeDatabase();
let a;
let manager; // may change only their own tasks, and manages the project of the tasks below
let doer; // the same role, and does the tasks
const tasks = {};

const transition = (login, id, action, { note = null, reviewer = null, override = null } = {}, check) =>
  tryAs(db, login, "select public.dc_task_transition($1, $2, $3, $4, $5)", [id, action, note, reviewer, override], { check });

const bulk = async (login, id, action, values, check) => {
  const { rows, checked } = await tryAs(db, login, "select public.dc_task_bulk($1, $2, $3) as results", [[id], action, values], { check });
  return { ...rows[0].results[0], checked };
};

const getTask = (id) => (tx) =>
  getOne(tx, `select t.priority, t.due_has_time, t.reviewer_id, t.sm_project_id, t.dev_project_id,
    array(select team_member_id from public.dc_task_assignees where task_id = t.id) as people from public.dc_tasks t where t.id = $1`, [id]);

beforeAll(async () => {
  a = await makeOrganisation(db, "a");
  await runAs(db, a.admin, async (tx) => {
    const role = await insert(tx, "dc_roles", { name: "Own tasks", permissions: { tasks: { read: "own", update: "own" } } });
    const addMember = (name) => insert(tx, "dc_team_members", { member_name: name, email: `${name}@a.test`, role_id: role.id });
    manager = await addMember("manager");
    doer = await addMember("doer");
    const project = await insert(tx, "dc_dev_projects", { client_id: a.client.id, manager_id: manager.id, project_name: "Site" });
    const add = async (name, values) => {
      tasks[name] = await insert(tx, "dc_tasks", {
        title: name, dev_project_id: project.id, due_at: "2030-01-01T10:00:00Z", created_by_team_member_id: a.adminMember.id, ...values });
      await insert(tx, "dc_task_assignees", { task_id: tasks[name].id, team_member_id: doer.id });
    };
    await add("free", {});
    await add("reviewed", { reviewer_id: a.member.id });
    await add("closed", { status: "done" });
    await add("waiting", {});
    await add("subtask", { parent_id: tasks.waiting.id });
    await tx.query("select public.dc_task_add_dependency($1, $2)", [tasks.waiting.id, tasks.free.id]);
  });
  manager.login = await signUp(db, "manager@a.test");
  doer.login = await signUp(db, "doer@a.test");
});

describe("a step of one task", () => {
  test("who does it may complete it, but not past its reviewer. The manager of the project may", async () => {
    expect((await transition(doer.login, tasks.free.id, "complete")).error).toBeUndefined();
    expect((await transition(doer.login, tasks.reviewed.id, "complete")).error.message).toBe("This task has a reviewer: send it for review.");
    expect((await transition(manager.login, tasks.reviewed.id, "complete")).error).toBeUndefined();
  });

  test("only who raised it or manages it may cancel it", async () => {
    expect((await transition(doer.login, tasks.free.id, "cancel", { note: "No" })).error.message).toBe("You are not allowed to do this on this task.");
    expect((await transition(manager.login, tasks.free.id, "cancel", { note: "No" })).error).toBeUndefined();
  });

  test("the status is checked before the person, and the person before the reason", async () => {
    expect((await transition(doer.login, tasks.closed.id, "cancel")).error.message).toBe("This action is not possible now. Refresh and try again.");
    expect((await transition(doer.login, tasks.free.id, "cancel")).error.message).toBe("You are not allowed to do this on this task.");
    expect((await transition(manager.login, tasks.free.id, "cancel")).error.message).toBe("A reason is required.");
  });
});

describe("completing a task with open items", () => {
  test("names the open blockers and subtasks, with a code for the server", async () => {
    const { error } = await transition(manager.login, tasks.waiting.id, "complete");
    const { waiting, free, subtask } = tasks;
    expect(error.message).toBe(`Cannot complete ${waiting.key} yet. Open blockers: ${free.key}. Open subtasks: ${subtask.key}.`);
    expect(error.detail).toBe("open_items blockers subtasks");
  });

  test("leaving subtasks open is for admins, and never skips a blocker", async () => {
    const leaveOpen = (login) => transition(login, tasks.waiting.id, "complete", { override: "leave_open" });
    expect((await leaveOpen(a.memberLogin)).error.message).toBe("Only an admin can leave subtasks open.");
    expect((await leaveOpen(a.admin)).error.detail).toBe("open_items blockers");
  });

  test("completing it anyway is for a role that may change all tasks", async () => {
    const anyway = (login) => transition(login, tasks.waiting.id, "complete", { override: "complete_anyway" });
    expect((await anyway(manager.login)).error.message).toBe("Your role cannot complete a task with open items.");
    expect((await anyway(a.memberLogin)).error).toBeUndefined();
  });
});

describe("a bulk change", () => {
  test.each([
    ["priority", () => ({ priority: "high" })],
    ["due", () => ({ due_at: "2031-01-01T00:00:00Z", due_has_time: false })],
    ["reviewer", () => ({ reviewer_id: a.member.id })],
    ["project", () => ({ kind: "sm", project_id: a.smProject.id })],
    ["assignee", () => ({ mode: "replace", team_member_id: a.member.id })],
  ])("of %s answers the old values, and restoring them brings the task back", async (action, getValues) => {
    const { id } = tasks.free;
    const old = await getTask(id)(db);
    const change = await bulk(a.admin, id, action, getValues(), getTask(id));
    expect(change).toMatchObject({ ok: true, error: null });
    expect(change.checked).not.toEqual(old);

    const checked = await db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: a.admin })]);
      await tx.query("select public.dc_task_bulk($1, $2, $3)", [[id], action, getValues()]);
      await tx.query("select public.dc_task_bulk($1, 'restore', $2)", [[id], { [id]: change.previous }]);
      const restored = await getTask(id)(tx);
      await tx.rollback();
      return restored;
    });
    expect(checked).toEqual(old);
  });

  test("uses only the value that belongs to the action", async () => {
    const { checked, previous } = await bulk(a.admin, tasks.free.id, "priority", { priority: "high", reviewer_id: a.member.id }, getTask(tasks.free.id));
    expect(checked).toMatchObject({ priority: "high", reviewer_id: null });
    expect(previous).toEqual({ priority: "medium" });
  });

  test("says for each task why it was not changed", async () => {
    expect(await bulk(a.admin, tasks.closed.id, "due", { shift_days: 1 })).toMatchObject({ ok: false, error: "This task is closed.", previous: null });
    expect((await bulk(a.admin, tasks.subtask.id, "project", { kind: "sm", project_id: a.smProject.id })).error).toBe("Subtasks have no project of their own.");
    expect((await bulk(a.admin, tasks.free.id, "restore", {})).error).toBe("Nothing to restore.");
  });
});
