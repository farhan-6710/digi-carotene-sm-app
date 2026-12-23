import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, TASK, TASK_2, PROJECT] = ["a1", "a2", "b1", "b2", "c1"].map(id);

const TASKS = "/rest/v1/tasks";
const PROFILES = "/rest/v1/profiles";
const SM = "/rest/v1/sm_projects";
const DEV = "/rest/v1/dev_projects";
const OTHER = "/rest/v1/other_projects";
const NO_PROJECTS = { [SM]: [200, []], [DEV]: [200, []], [OTHER]: [200, []] };

const row = (values) => ({
  id: TASK, title: "Banner", status: "todo", parent_id: null, reviewer_id: null, updated_at: "2026-12-01T00:00:00Z",
  due_at: "2026-12-20T13:30:00+00:00", sm_project: null, dev_project: null, other_project: null,
  client_id: null, client: null, assigned_to_team_member_id: null, assigned_to: null,
  task_followers: [], task_assignees: [], blocked_by: [], ...values,
});
const assignedTo = (memberId) => [{ team_member_id: memberId, client_id: null, team_members: null, clients: null }];
const as = (team_role) => ({ [PROFILES]: [200, { team_members: { id: ME, team_role } }] });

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

  test("an admin gets every task without subtasks, the newest change first", async () => {
    const calls = fakeSupabase({ ...as("admin"), [TASKS]: [200, [row()]] });
    const [task] = (await send("GET", "/tasks", { token })).json();
    expect(task).toMatchObject({ id: TASK, eta_date: "2026-12-20", eta_time: "7:00 PM" });

    const [query] = callsTo(calls, TASKS).map(params);
    expect([query.get("parent_id"), query.get("order")]).toEqual(["is.null", "updated_at.desc,id.asc"]);
    expect(callsTo(calls, SM)).toHaveLength(0);
  });

  test("more than 1,000 tasks are read page by page", async () => {
    const pages = [Array.from({ length: 1000 }, () => row()), [row({ id: TASK_2 })]];
    fakeSupabase({ ...as("admin"), [TASKS]: [200, pages[0]] });
    const fetchFirst = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) => {
      const isSecond = String(input).includes("offset=1000");
      return isSecond ? Promise.resolve(Response.json(pages[1])) : fetchFirst(input, options);
    });
    expect((await send("GET", "/tasks", { token })).json()).toHaveLength(1001);
  });

  test("a manager gets the tasks of projects they manage or work on, and nothing else", async () => {
    const projects = [
      { id: PROJECT, manager_id: ASHA, team: [{ member_id: ME }] },
      { id: id("c2"), manager_id: ME, team: [] },
      { id: id("c3"), manager_id: ASHA, team: [] },
    ];
    const calls = fakeSupabase({ ...as("manager"), ...NO_PROJECTS, [SM]: [200, projects], [TASKS]: [200, [row()]] });
    expect((await send("GET", "/tasks", { token })).json()).toHaveLength(1);

    const queries = callsTo(calls, TASKS).map(params);
    expect(queries).toHaveLength(1);
    expect(queries[0].get("sm_project_id")).toBe(`in.(${PROJECT},${id("c2")})`);
  });

  test.each(["social_media_executive", "sales_manager"])(
    "%s gets what they raised, are on, follow or manage, each task once",
    async (role) => {
      const projects = [
        { id: PROJECT, manager_id: ASHA, team: [{ member_id: ME }] },
        { id: id("c2"), manager_id: ME, team: [] },
      ];
      const calls = fakeSupabase({ ...as(role), ...NO_PROJECTS, [SM]: [200, projects], [TASKS]: [200, [row()]] });
      expect((await send("GET", "/tasks", { token })).json()).toHaveLength(1);

      const queries = callsTo(calls, TASKS).map(params);
      expect(queries.map((query) => query.get("created_by_team_member_id")).filter(Boolean)).toEqual([`eq.${ME}`]);
      expect(queries.filter((query) => query.get("mine.team_member_id") === `eq.${ME}`)).toHaveLength(2);
      // Working on a project is not enough
      expect(queries.map((query) => query.get("sm_project_id")).filter(Boolean)).toEqual([`in.(${id("c2")})`]);
    },
  );

  test("many projects are asked for in groups, so the address stays short", async () => {
    const projects = Array.from({ length: 250 }, (_, i) => ({
      id: `6f1c1d5e-0000-4000-8000-${String(i).padStart(12, "0")}`, manager_id: ME, team: [],
    }));
    const calls = fakeSupabase({ ...as("manager"), ...NO_PROJECTS, [SM]: [200, projects], [TASKS]: [200, []] });
    await send("GET", "/tasks", { token });
    expect(callsTo(calls, TASKS)).toHaveLength(2);
  });

  test("someone outside the team gets an empty list", async () => {
    fakeSupabase({ [PROFILES]: [200, { team_members: null }] });
    expect((await send("GET", "/tasks", { token })).json()).toEqual([]);
  });

  test("a database error is an error, not an empty list", async () => {
    fakeSupabase({ ...as("admin"), [TASKS]: [500, { message: "secret detail" }] });
    const res = await send("GET", "/tasks", { token });
    expect([res.statusCode, res.json().error]).toEqual([500, "Something went wrong. Please try again."]);
  });
});

describe("the shape of a task", () => {
  const load = async (values) => {
    fakeSupabase({ ...as("admin"), [TASKS]: [200, [row(values)]] });
    return (await send("GET", "/tasks", { token })).json()[0];
  };

  test("the project of any kind comes as one, with its manager even when the name is hidden", async () => {
    const task = await load({ dev_project: { id: PROJECT, project_name: "Site", manager_id: ASHA, manager: null } });
    expect(task.projects).toMatchObject({ id: PROJECT, manager: { id: ASHA, member_name: "—" } });
    expect(task).not.toHaveProperty("dev_project");
  });

  test("an old task without assignee rows shows the assignee on the task itself", async () => {
    const assigned_to = { id: ASHA, member_name: "Asha" };
    const task = await load({ assigned_to_team_member_id: ASHA, assigned_to });
    expect(task.assignees).toEqual([{ team_member_id: ASHA, client_id: null, team_member: assigned_to, client: null }]);
  });

  test("what blocks the task comes with it, without tasks this person may not see", async () => {
    const blocker = { id: TASK_2, key: "DC-2", title: "Copy", status: "todo", deleted_at: null };
    expect((await load({ blocked_by: [{ task: blocker }, { task: null }] })).blocked_by).toEqual([blocker]);
  });
});

describe("my tasks", () => {
  test("holds what the person is assigned, plus what waits on their review", async () => {
    const rows = [
      row({ id: id("d1"), task_assignees: assignedTo(ME) }),
      row({ id: id("d2"), status: "in_review", reviewer_id: ME, task_assignees: assignedTo(ASHA) }),
      row({ id: id("d3"), status: "in_progress", reviewer_id: ME, task_assignees: assignedTo(ASHA) }),
      row({ id: id("d4"), assigned_to_team_member_id: ME, task_assignees: assignedTo(ASHA) }),
      row({ id: id("d5"), parent_id: TASK, assigned_to_team_member_id: ME }),
    ];
    fakeSupabase({ ...as("social_media_executive"), [TASKS]: [200, rows] });
    const tasks = (await send("GET", "/tasks/mine", { token })).json();
    expect(tasks.map((task) => task.id).sort()).toEqual([id("d1"), id("d2"), id("d5")]);
  });

  test("keeps a done task of the person, but not one where they are only the reviewer", async () => {
    const rows = [
      row({ id: id("d1"), status: "done", task_assignees: assignedTo(ME) }),
      row({ id: id("d2"), status: "done", reviewer_id: ME, task_assignees: assignedTo(ASHA) }),
    ];
    fakeSupabase({ ...as("social_media_executive"), [TASKS]: [200, rows] });
    const tasks = (await send("GET", "/tasks/mine", { token })).json();
    expect(tasks.map((task) => task.id)).toEqual([id("d1")]);
  });

  test.each(["admin", "manager"])("%s can view a teammate's tasks", async (role) => {
    const calls = fakeSupabase({ ...as(role), [TASKS]: [200, [row({ task_assignees: assignedTo(ASHA) })]] });
    expect((await send("GET", `/tasks/mine?member_id=${ASHA}`, { token })).json()).toHaveLength(1);
    expect(params(callsTo(calls, TASKS)[0]).get("mine.team_member_id")).toBe(`eq.${ASHA}`);
  });

  test("nobody else can, also not by typing the address", async () => {
    const calls = fakeSupabase(as("social_media_executive"));
    expect((await send("GET", `/tasks/mine?member_id=${ASHA}`, { token })).statusCode).toBe(403);
    expect(callsTo(calls, TASKS)).toHaveLength(0);
  });

  test("a broken member id is a 400", async () => {
    fakeSupabase(as("admin"));
    expect((await send("GET", "/tasks/mine?member_id=x", { token })).statusCode).toBe(400);
  });
});

test("Today asks for open work: tasks and subtasks assigned or to review, and only tasks followed", async () => {
  const calls = fakeSupabase({ ...as("social_media_executive"), [TASKS]: [200, [row()]] });
  expect((await send("GET", "/tasks/needs-attention", { token })).json()).toHaveLength(1);

  const queries = callsTo(calls, TASKS).map(params);
  const review = queries.filter((query) => query.has("reviewer_id"));
  expect(review.map((query) => query.get("status"))).toEqual(["eq.in_review"]);
  const open = queries.filter((query) => !query.has("reviewer_id"));
  expect(open.every((query) => query.get("status").includes("todo") && !query.get("status").includes("done"))).toBe(true);
  const topLevelOnly = queries.filter((query) => query.get("parent_id") === "is.null");
  expect(topLevelOnly).toHaveLength(1);
  expect(topLevelOnly[0].get("select")).toContain("mine:task_followers!inner");
});
