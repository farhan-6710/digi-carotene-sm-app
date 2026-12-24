import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const MEMBERS = "/rest/v1/dc_team_members";
const CLIENTS = "/rest/v1/dc_clients";
const ASSIGNEES = "/rest/v1/dc_task_assignees";
const LAST_ADMIN = "This is the only admin. Make someone else an admin first.";
const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER_ID = "6f1c1d5e-0000-4000-8000-0000000000a2";
const CALLER_ID = "6f1c1d5e-0000-4000-8000-0000000000a3";
const TASK = "6f1c1d5e-0000-4000-8000-0000000000b1";
const SHARED_TASK = "6f1c1d5e-0000-4000-8000-0000000000b2";
const SINCE = "2026-01-01T00:00:00Z";
const ASHA = { member_name: " Asha ", email: " Asha@Agency.CO ", mobile_number: "", team_role: "editor" };
const LINKED = [409, { code: "23503", message: "violates foreign key constraint" }];

const token = await makeToken();
// Signed in with this role. `admins`: the ids of the first two admins
const signedInAs = (team_role, admins = [CALLER_ID, OTHER_ID]) => ({
  "/rest/v1/dc_profiles": [200, { team_members: { id: CALLER_ID, team_role } }],
  [`GET ${MEMBERS}?select=id&team_role=eq.admin&limit=2`]: [200, admins.map((id) => ({ id }))],
});
// A row of the member on a task. `ids`: everyone on the task, the first assignee first
const assignee = (task_id, ids) => ({
  task_id,
  created_at: SINCE,
  task: { assignees: ids.map((team_member_id) => ({ team_member_id })) },
});
const isWrite = (call) => call.method !== "GET";
// Such as "PATCH dc_leads owner_id"
const toStep = ({ method, path }) => {
  const [, table, column] = path.match(/v1\/(\w+)\?(\w+)=/);
  return `${method} ${table} ${column}`;
};

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("reading team members", () => {
  test("the old role executive becomes sm_executive", async () => {
    fakeSupabase({ [MEMBERS]: [200, [{ id: ID, team_role: "executive" }, { id: OTHER_ID, team_role: "admin" }]] });
    const members = (await send("GET", "/team-members", { token })).json();
    expect(members.map((member) => member.team_role)).toEqual(["sm_executive", "admin"]);
  });

  test("can be limited to some ids, which must be ids", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, []] });
    await send("GET", `/team-members?ids=${ID},${OTHER_ID}`, { token });
    expect(decodeURIComponent(calls[0].path)).toContain(`id=in.(${ID},${OTHER_ID})`);
    expect((await send("GET", "/team-members?ids=abc", { token })).statusCode).toBe(400);
    expect(calls).toHaveLength(1);
  });

  test("the admins come with their name only", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, []] });
    await send("GET", "/team-members/admins", { token });
    expect(decodeURIComponent(calls[0].path)).toContain("select=id,member_name&team_role=eq.admin");
  });
});

describe("saving a team member", () => {
  test("cleans the values and links the login, also when that fails", async () => {
    const calls = fakeSupabase({
      [MEMBERS]: [201, { id: ID, email: "asha@agency.co", team_role: "editor" }],
      "/rest/v1/rpc/dc_link_profile_by_email": [500, { message: "boom" }],
    });
    const answer = await send("POST", "/team-members", { token, body: ASHA });
    expect(answer.statusCode).toBe(201);
    const [created, linked] = calls.filter(isWrite);
    expect(created.body).toEqual({
      member_name: "Asha",
      email: "asha@agency.co",
      mobile_number: null,
      team_role: "editor",
    });
    expect(linked.body).toEqual({ lookup_email: "asha@agency.co" });
  });

  test("refuses a missing name or email and an unknown role", async () => {
    const calls = fakeSupabase();
    for (const values of [{ member_name: "" }, { email: " " }, { team_role: "owner" }, { on_leave: "no" }]) {
      const answer = await send("PUT", `/team-members/${ID}`, { token, body: { ...ASHA, ...values } });
      expect(answer.statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("a change that reached no row is a 404", async () => {
    fakeSupabase({ [MEMBERS]: [200, []] });
    expect((await send("PUT", `/team-members/${ID}`, { token, body: ASHA })).statusCode).toBe(404);
  });

  test("refuses the email of a client, before anything is saved", async () => {
    for (const [method, address] of [["POST", "/team-members"], ["PUT", `/team-members/${ID}`]]) {
      const calls = fakeSupabase({ [CLIENTS]: [200, [{ id: "c1" }]] });
      const answer = await send(method, address, { token, body: ASHA });
      expect(answer.statusCode).toBe(409);
      expect(answer.json().error).toContain("belongs to a client");
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("the only admin keeps that role, and can still change the rest", async () => {
    const answers = { ...signedInAs("admin", [ID]), [MEMBERS]: [200, [{ id: ID, email: "asha@agency.co" }]] };
    const calls = fakeSupabase(answers);
    const refused = await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
    expect(refused.statusCode).toBe(409);
    expect(refused.json()).toEqual({ error: LAST_ADMIN });
    expect(calls.filter(isWrite)).toHaveLength(0);

    const saved = await send("PUT", `/team-members/${ID}`, { token, body: { ...ASHA, team_role: "admin" } });
    expect(saved.statusCode).toBe(200);
  });

  test("an admin can get another role while there is a second admin", async () => {
    fakeSupabase({ ...signedInAs("admin", [ID, OTHER_ID]), [MEMBERS]: [200, [{ id: ID, email: "asha@agency.co" }]] });
    expect((await send("PUT", `/team-members/${ID}`, { token, body: ASHA })).statusCode).toBe(200);
  });

  test("shows our own database rules and hides raw errors", async () => {
    const save = async (error) => {
      fakeSupabase({ [MEMBERS]: [400, { details: null, ...error }] });
      const answer = await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
      return [answer.statusCode, answer.json().error];
    };
    expect(await save({ code: "P0001", message: "Your role cannot change this." })).toEqual([
      400,
      "Your role cannot change this.",
    ]);
    expect(await save({ code: "42501", message: "violates row-level security policy" })).toEqual([
      403,
      "You don't have permission to do that.",
    ]);
    expect(await save({ code: "XX000", message: "secret detail" })).toEqual([
      500,
      "Something went wrong. Please try again.",
    ]);
  });
});

describe("deleting a team member", () => {
  test("only an admin may, and nothing changes for anyone else, also with force", async () => {
    for (const address of [`/team-members/${ID}`, `/team-members/${ID}?force=true`]) {
      const calls = fakeSupabase({ ...signedInAs("manager"), [MEMBERS]: [200, [{ id: OTHER_ID }]] });
      expect((await send("DELETE", address, { token })).statusCode).toBe(403);
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("the only admin stays, also with force", async () => {
    for (const address of [`/team-members/${ID}`, `/team-members/${ID}?force=true`]) {
      const calls = fakeSupabase({ ...signedInAs("admin", [ID]), [MEMBERS]: [200, [{ id: OTHER_ID }]] });
      const answer = await send("DELETE", address, { token });
      expect(answer.statusCode).toBe(409);
      expect(answer.json()).toEqual({ error: LAST_ADMIN });
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("removes their approval requests first, then the member", async () => {
    const calls = fakeSupabase({ ...signedInAs("admin"), [MEMBERS]: [200, [{ id: ID }]] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(200);
    expect(calls.filter(isWrite).map(toStep)).toEqual([
      "DELETE dc_post_approval_requests requested_by_team_member_id",
      "DELETE dc_team_members id",
    ]);
  });

  test("says when they are still linked, with a code for the second question", async () => {
    fakeSupabase({ ...signedInAs("admin"), [MEMBERS]: LINKED });
    const answer = await send("DELETE", `/team-members/${ID}`, { token });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().code).toBe("TEAM_MEMBER_STILL_LINKED");
  });

  test("force ends the seats, hands over the work and deletes, in this order", async () => {
    const calls = fakeSupabase({
      ...signedInAs("admin"),
      [MEMBERS]: [200, [{ id: OTHER_ID }]],
      [`GET ${ASSIGNEES}`]: [200, [assignee(TASK, [ID, CALLER_ID])]],
    });
    const answer = await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(answer.statusCode).toBe(200);

    const writes = calls.filter(isWrite);
    expect(writes.map(toStep)).toEqual([
      "PATCH dc_sm_project_team_members member_id",
      "PATCH dc_dev_project_team_members member_id",
      "PATCH dc_other_project_team_members member_id",
      "PATCH dc_production_plan_team_members member_id",
      "PATCH dc_sm_projects manager_id",
      "PATCH dc_other_projects manager_id",
      "PATCH dc_dev_projects manager_id",
      "PATCH dc_production_plans manager_id",
      "PATCH dc_production_plans shoot_incharge_id",
      "PATCH dc_leads owner_id",
      "PATCH dc_tasks created_by_team_member_id",
      "PATCH dc_tasks id",
      "POST dc_task_assignees on_conflict",
      "DELETE dc_task_assignees team_member_id",
      "DELETE dc_task_comments author_team_member_id",
      "DELETE dc_project_messages author_team_member_id",
      "DELETE dc_post_approval_requests requested_by_team_member_id",
      "DELETE dc_team_members id",
    ]);
    const byMember = [...writes.slice(0, 11), ...writes.slice(13)]; // all but the two of their own tasks
    for (const call of byMember) expect(call.path).toContain(`=eq.${ID}`);
    for (const seat of writes.slice(0, 4)) expect(seat.path).toContain("ended_at=is.null");
    expect(writes.slice(4, 13).map((call) => call.body)).toEqual([
      { is_active: false, manager_id: OTHER_ID },
      { is_active: false, manager_id: OTHER_ID },
      { status: "inactive", manager_id: OTHER_ID },
      { manager_id: OTHER_ID },
      { shoot_incharge_id: null },
      { owner_id: OTHER_ID },
      { created_by_team_member_id: OTHER_ID },
      { status: "done" },
      [{ task_id: TASK, team_member_id: OTHER_ID, created_at: SINCE }],
    ]);
  });

  test("only tasks they are the first assignee of go to the new owner, who may be on one already", async () => {
    const calls = fakeSupabase({
      ...signedInAs("admin"),
      [MEMBERS]: [200, [{ id: OTHER_ID }]],
      [`GET ${ASSIGNEES}`]: [200, [assignee(TASK, [ID, OTHER_ID]), assignee(SHARED_TASK, [CALLER_ID, ID])]],
    });
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await send("DELETE", `/team-members/${ID}?force=true`, { token });

    const read = calls.find((call) => call.method === "GET" && call.path.startsWith(ASSIGNEES));
    expect(new URL(read.path, "http://supabase").searchParams.get("task.assignees.order")).toBe(
      "created_at.asc,team_member_id.asc",
    );
    const closed = calls.find((call) => call.body?.status === "done");
    expect(decodeURIComponent(closed.path)).toContain(`id=in.(${TASK})`);
    const added = calls.find((call) => call.method === "POST" && call.path.startsWith(ASSIGNEES));
    expect(added.body.map((row) => row.task_id)).toEqual([TASK]);
    expect(decodeURIComponent(added.path)).toContain("on_conflict=task_id,team_member_id");
    const [, options] = fetchSpy.mock.calls.find(([url, { method }]) => method === "POST" && String(url).includes(ASSIGNEES));
    expect(new Headers(options.headers).get("prefer")).toContain("resolution=ignore-duplicates");
  });

  test("without another admin the first other member takes over", async () => {
    const calls = fakeSupabase({
      ...signedInAs("admin"),
      [`GET ${MEMBERS}?select=id&id=neq.${ID}&order=member_name.asc&limit=1&team_role=eq.admin`]: [200, []],
      [MEMBERS]: [200, [{ id: OTHER_ID }]],
    });
    await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(calls.find((call) => call.path.includes("/dc_leads")).body).toEqual({ owner_id: OTHER_ID });
  });

  test("force changes nothing when there is nobody to take over", async () => {
    const calls = fakeSupabase({ ...signedInAs("admin"), [MEMBERS]: [200, []] });
    const answer = await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(answer.statusCode).toBe(409);
    expect(calls.filter(isWrite)).toHaveLength(0);
  });

  test("a delete that reached no row is a 404", async () => {
    fakeSupabase({ ...signedInAs("admin"), [MEMBERS]: [200, []] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(404);
  });
});
