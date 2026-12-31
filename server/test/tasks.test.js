import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, TASK, TASK_2, PROJECT] = ["a1", "a2", "b1", "b2", "c1"].map(id);

const TASKS = "/rest/v1/dc_tasks";
const PROFILES = "/rest/v1/dc_profiles";

const row = (values) => ({
  id: TASK, title: "Banner", status: "todo", parent_id: null, reviewer_id: null, updated_at: "2026-12-01T00:00:00Z",
  due_at: "2026-12-20T13:30:00+00:00", sm_project: null, dev_project: null, other_project: null,
  task_followers: [], task_assignees: [], blocked_by: [], ...values,
});
const assignedTo = (memberId) => [{ team_member_id: memberId, created_at: "2026-12-01T00:00:00Z", team_members: null }];
const as = (role) => ({ [PROFILES]: [200, { team_members: memberWith(ME, role) }] });

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, path) => calls.filter((call) => call.path.startsWith(path));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("all tasks", () => {
  test("needs a login", async () => {
    fakeSupabase();
    for (const [method, url] of [
      ["GET", "/tasks"], ["GET", "/tasks/mine"], ["GET", "/tasks/needs-attention"], ["GET", "/search?q=ab"],
      ["POST", "/tasks"], ["DELETE", "/tasks"], ["PUT", "/tasks/bulk"], ["PUT", `/tasks/${TASK}`],
      ["DELETE", `/tasks/${TASK}`], ["PUT", `/tasks/${TASK}/status`], ["PUT", `/tasks/${TASK}/due`],
      ["POST", `/tasks/${TASK}/copy`], ["POST", `/tasks/${TASK}/subtasks`], ["GET", "/task-saved-views"],
    ]) {
      expect((await send(method, url)).statusCode, `${method} ${url}`).toBe(401);
    }
  });

  test.each(["Admin", "Manager", "SM Executive"])("%s gets what row level security allows, without subtasks, the newest change first", async (role) => {
    const calls = fakeSupabase({ ...as(role), [TASKS]: [200, [row()]] });
    const [task] = (await send("GET", "/tasks", { token })).json();
    expect(task).toMatchObject({ id: TASK, eta_date: "2026-12-20", eta_time: "7:00 PM" });

    const [query] = callsTo(calls, TASKS).map(params);
    expect([query.get("parent_id"), query.get("order")]).toEqual(["is.null", "updated_at.desc,id.asc"]);
    expect(callsTo(calls, TASKS)).toHaveLength(1);
  });

  test("?project_id= asks for the tasks of one project of any kind, still without subtasks", async () => {
    const calls = fakeSupabase({ ...as("SM Executive"), [TASKS]: [200, [row()]] });
    expect((await send("GET", `/tasks?project_id=${PROJECT}`, { token })).json()).toHaveLength(1);
    const [query, ...others] = callsTo(calls, TASKS).map(params);
    expect(query.get("or")).toBe(`(sm_project_id.eq.${PROJECT},dev_project_id.eq.${PROJECT},other_project_id.eq.${PROJECT})`);
    expect([query.get("parent_id"), query.get("order")]).toEqual(["is.null", "updated_at.desc,id.asc"]);
    expect(others).toEqual([]);
  });

  test("a broken project id is a 400 and asks for no task", async () => {
    for (const value of ["", "x", `${PROJECT},id.not.is.null`, `${PROJECT}&project_id=${PROJECT}`]) {
      const calls = fakeSupabase({ ...as("Admin"), [TASKS]: [200, [row()]] });
      expect((await send("GET", `/tasks?project_id=${value}`, { token })).statusCode, value).toBe(400);
      expect(callsTo(calls, TASKS)).toEqual([]);
    }
  });

  test("a client gets no task of a project here, also when the database gives them some", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_members: null }], [TASKS]: [200, [row()]] });
    expect((await send("GET", `/tasks?project_id=${PROJECT}`, { token })).json()).toEqual([]);
  });

  test("more than 1,000 tasks are read page by page", async () => {
    const pages = [Array.from({ length: 1000 }, () => row()), [row({ id: TASK_2 })]];
    fakeSupabase({ ...as("Admin"), [TASKS]: [200, pages[0]] });
    const fetchFirst = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) => {
      const isSecond = String(input).includes("offset=1000");
      return isSecond ? Promise.resolve(Response.json(pages[1])) : fetchFirst(input, options);
    });
    expect((await send("GET", "/tasks", { token })).json()).toHaveLength(1001);
  });

  test("someone outside the team gets an empty list, also when the database gives them tasks", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_members: null }], [TASKS]: [200, [{ id: "t1" }]] });
    expect((await send("GET", "/tasks", { token })).json()).toEqual([]);
  });

  test("a database error is an error, not an empty list", async () => {
    fakeSupabase({ ...as("Admin"), [TASKS]: [500, { message: "secret detail" }] });
    const res = await send("GET", "/tasks", { token });
    expect([res.statusCode, res.json().error]).toEqual([500, "Something went wrong. Please try again."]);
  });
});

describe("the shape of a task", () => {
  const load = async (values) => {
    fakeSupabase({ ...as("Admin"), [TASKS]: [200, [row(values)]] });
    return (await send("GET", "/tasks", { token })).json()[0];
  };

  test("the project of any kind comes as one, with its manager even when the name is hidden", async () => {
    const task = await load({ dev_project: { id: PROJECT, project_name: "Site", manager_id: ASHA, manager: null } });
    expect(task.projects).toMatchObject({ id: PROJECT, manager: { id: ASHA, member_name: "—" } });
    expect(task).not.toHaveProperty("dev_project");
  });

  test("what blocks the task comes with it, without tasks this person may not see", async () => {
    const blocker = { id: TASK_2, key: "DC-2", title: "Copy", status: "todo" };
    expect((await load({ blocked_by: [{ task: blocker }, { task: null }] })).blocked_by).toEqual([blocker]);
  });
});

describe("my tasks", () => {
  test("holds what the person is assigned, plus what waits on their review, each task once", async () => {
    const calls = fakeSupabase({ ...as("SM Executive"), [TASKS]: [200, [row({ task_assignees: assignedTo(ME) })]] });
    expect((await send("GET", "/tasks/mine", { token })).json()).toHaveLength(1);

    const [assigned, review, ...others] = callsTo(calls, TASKS).map(params);
    expect(assigned.get("mine.team_member_id")).toBe(`eq.${ME}`);
    expect(assigned.get("select")).toContain("mine:dc_task_assignees!inner");
    expect([review.get("status"), review.get("reviewer_id")]).toEqual(["eq.in_review", `eq.${ME}`]);
    expect(others).toEqual([]);
  });

  test("keeps a done task of the person", async () => {
    const calls = fakeSupabase({ ...as("SM Executive"), [TASKS]: [200, []] });
    await send("GET", "/tasks/mine", { token });
    expect(params(callsTo(calls, TASKS)[0]).has("status")).toBe(false);
  });

  test.each(["Admin", "Manager"])("%s can view a teammate's tasks", async (role) => {
    const calls = fakeSupabase({ ...as(role), [TASKS]: [200, [row({ task_assignees: assignedTo(ASHA) })]] });
    expect((await send("GET", `/tasks/mine?member_id=${ASHA}`, { token })).json()).toHaveLength(1);
    expect(params(callsTo(calls, TASKS)[0]).get("mine.team_member_id")).toBe(`eq.${ASHA}`);
  });

  test("nobody else can, also not by typing the address", async () => {
    const calls = fakeSupabase(as("SM Executive"));
    expect((await send("GET", `/tasks/mine?member_id=${ASHA}`, { token })).statusCode).toBe(403);
    expect(callsTo(calls, TASKS)).toHaveLength(0);
  });

  test("a broken member id is a 400", async () => {
    fakeSupabase(as("Admin"));
    expect((await send("GET", "/tasks/mine?member_id=x", { token })).statusCode).toBe(400);
  });
});

test("Today asks for open work: tasks and subtasks assigned or to review, and only tasks followed", async () => {
  const calls = fakeSupabase({ ...as("SM Executive"), [TASKS]: [200, [row()]] });
  expect((await send("GET", "/tasks/needs-attention", { token })).json()).toHaveLength(1);

  const queries = callsTo(calls, TASKS).map(params);
  const review = queries.filter((query) => query.has("reviewer_id"));
  expect(review.map((query) => query.get("status"))).toEqual(["eq.in_review"]);
  const open = queries.filter((query) => !query.has("reviewer_id"));
  expect(open.every((query) => query.get("status").includes("todo") && !query.get("status").includes("done"))).toBe(true);
  const topLevelOnly = queries.filter((query) => query.get("parent_id") === "is.null");
  expect(topLevelOnly).toHaveLength(1);
  expect(topLevelOnly[0].get("select")).toContain("mine:dc_task_followers!inner");
});
