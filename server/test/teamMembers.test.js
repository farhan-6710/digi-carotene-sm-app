import { beforeEach, describe, expect, test, vi } from "vitest";

import { catchMessages } from "./catchMessages";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const MEMBERS = "/rest/v1/dc_team_members";
const ADMINS = "/rest/v1/rpc/dc_fetch_admins";
const ASSIGNEES = "/rest/v1/dc_task_assignees";
const LAST_ADMIN = "This is the only admin. Make someone else an admin first.";
const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER_ID = "6f1c1d5e-0000-4000-8000-0000000000a2";
const CALLER_ID = "6f1c1d5e-0000-4000-8000-0000000000a3";
const TASK = "6f1c1d5e-0000-4000-8000-0000000000b1";
const SHARED_TASK = "6f1c1d5e-0000-4000-8000-0000000000b2";
const SINCE = "2026-01-01T00:00:00Z";
const ROLE = "6f1c1d5e-0000-4000-8000-0000000000d1";
const IN_USE = "This email is already in use. Use another one.";
// The check of the database refuses it, or, when two people save it at once, its unique index
const EMAIL_TAKEN = [
  [400, { code: "P0001", message: IN_USE, details: null }],
  [409, { code: "23505", message: "duplicate key value", details: "Key (email)" }],
];
const ASHA = { member_name: " Asha ", email: " Asha@Agency.CO ", mobile_number: "", role_id: ROLE };
const LINKED = [409, { code: "23503", message: "violates foreign key constraint" }];

const token = await makeToken();
// Signed in with this role. `admins`: the ids of the admins, by name
const signedInAs = (role, admins = [CALLER_ID, OTHER_ID]) => ({
  "/rest/v1/dc_profiles": [200, { team_members: memberWith(CALLER_ID, role) }],
  [ADMINS]: [200, admins.map((id) => ({ id, member_name: id }))],
  "PATCH /rest/v1/dc_leads": [200, []],
});
// A row of the member on a task. `ids`: everyone on the task, the first assignee first
const assignee = (task_id, ids) => ({
  task_id,
  created_at: SINCE,
  task: { assignees: ids.map((team_member_id) => ({ team_member_id })) },
});
const membersCall = (calls) => calls.find((call) => call.path.startsWith(MEMBERS));
const isWrite = (call) => call.method !== "GET" && !call.path.startsWith(ADMINS);
// Such as "PATCH dc_leads owner_id"
const toStep = ({ method, path }) => {
  const [, table, column] = path.match(/v1\/(\w+)\?(\w+)=/);
  return `${method} ${table} ${column}`;
};

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("reading team members", () => {
  test("come with their role, and with null for a role that is missing or hidden", async () => {
    const role = { id: ROLE, name: "Writer", is_admin: false, permissions: {} };
    const calls = fakeSupabase({
      "/rest/v1/dc_profiles": [200, [{ team_member_id: CALLER_ID, team_members: { id: CALLER_ID } }]],
      [MEMBERS]: [200, [{ id: ID, role }, { id: OTHER_ID, role: null }]],
    });
    const members = (await send("GET", "/team-members", { token })).json();
    expect(members.map((member) => member.role)).toEqual([role, null]);
    const select = new URL(membersCall(calls).path, "http://supabase").searchParams.get("select");
    expect(select).toContain("role:dc_roles(id,name,is_admin,permissions)");
  });

  test("can be limited to some ids, which must be ids", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, []] });
    await send("GET", `/team-members?ids=${ID},${OTHER_ID}`, { token });
    expect(decodeURIComponent(membersCall(calls).path)).toContain(`id=in.(${ID},${OTHER_ID})`);
    const asked = calls.length;
    expect((await send("GET", "/team-members?ids=abc", { token })).statusCode).toBe(400);
    expect(calls).toHaveLength(asked);
  });

  test("the admins come with their name only", async () => {
    const admins = [{ id: ID, member_name: "Asha" }];
    fakeSupabase({ [ADMINS]: [200, admins] });
    expect((await send("GET", "/team-members/admins", { token })).json()).toEqual(admins);
  });
});

describe("saving a team member", () => {
  test("cleans the values and links the login, also when that fails", async () => {
    const calls = fakeSupabase({
      ...signedInAs("Admin"),
      [MEMBERS]: [201, { id: ID, email: "asha@agency.co" }],
      "/rest/v1/rpc/dc_link_profile_by_email": [500, { message: "boom" }],
    });
    const answer = await send("POST", "/team-members", { token, body: ASHA });
    expect(answer.statusCode).toBe(201);
    const [created, linked] = calls.filter(isWrite);
    expect(created.body).toEqual({
      member_name: "Asha",
      email: "asha@agency.co",
      mobile_number: null,
      role_id: ROLE,
    });
    expect(linked.body).toEqual({ lookup_email: "asha@agency.co" });
  });

  test("refuses a missing name or email and an unknown role", async () => {
    const calls = fakeSupabase(signedInAs("Admin"));
    for (const values of [{ member_name: "" }, { email: " " }, { role_id: "owner" }, { role_id: undefined }, { on_leave: "no" }]) {
      const answer = await send("PUT", `/team-members/${ID}`, { token, body: { ...ASHA, ...values } });
      expect(answer.statusCode).toBe(400);
    }
    expect(calls.filter(isWrite)).toHaveLength(0);
  });

  test("is only for admins, also for their own row", async () => {
    for (const role of ["Manager", "Sales Manager", undefined]) {
      const calls = fakeSupabase(signedInAs(role));
      for (const [method, address] of [["POST", "/team-members"], ["PUT", `/team-members/${ID}`], ["PUT", `/team-members/${CALLER_ID}`]]) {
        expect((await send(method, address, { token, body: ASHA })).statusCode).toBe(403);
      }
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("a role that does not exist is a 400", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: LINKED });
    const answer = await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
    expect([answer.statusCode, answer.json().error]).toEqual([400, "Pick a role from the list."]);
  });

  test("tells open pages that roles changed, but not when nothing was saved", async () => {
    const readMessages = catchMessages();
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [200, []] });
    await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
    expect(await readMessages()).toEqual([]);
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [200, [{ id: ID, email: "asha@agency.co" }]] });
    await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
    expect(await readMessages()).toEqual([[ORGANISATION_ID, "roles-changed"]]);
  });

  test("the organisation is read before the change, because an admin can take away their own access", async () => {
    const current = "/rest/v1/rpc/dc_current_organisation_id";
    for (const [method, body] of [["PUT", ASHA], ["DELETE", undefined]]) {
      const calls = fakeSupabase({
        ...signedInAs("Admin"), [current]: [200, ORGANISATION_ID], [MEMBERS]: [200, [{ id: CALLER_ID }]],
      });
      expect((await send(method, `/team-members/${CALLER_ID}`, { token, body })).statusCode).toBe(200);
      const paths = calls.map((call) => call.path);
      expect(paths.filter((path) => path === current)).toHaveLength(1);
      expect(paths.indexOf(current)).toBeLessThan(paths.findIndex((path) => path.startsWith(MEMBERS)));
    }
  });

  test("a change that reached no row is a 404", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [200, []] });
    expect((await send("PUT", `/team-members/${ID}`, { token, body: ASHA })).statusCode).toBe(404);
  });

  test("says that an email is taken, without saying where", async () => {
    for (const [method, address] of [["POST", "/team-members"], ["PUT", `/team-members/${ID}`]]) {
      for (const [status, error] of EMAIL_TAKEN) {
        fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [400, error] });
        const answer = await send(method, address, { token, body: ASHA });
        expect([answer.statusCode, answer.json()]).toEqual([status, { error: IN_USE }]);
      }
    }
  });

  test("the only admin keeps that role: the database refuses the change", async () => {
    fakeSupabase({ ...signedInAs("Admin", [ID]), [MEMBERS]: [400, { code: "P0001", message: LAST_ADMIN, details: null }] });
    const answer = await send("PUT", `/team-members/${ID}`, { token, body: ASHA });
    expect([answer.statusCode, answer.json()]).toEqual([409, { error: LAST_ADMIN }]);
  });

  test("shows our own database rules and hides raw errors", async () => {
    const save = async (error) => {
      fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [400, { details: null, ...error }] });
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
      const calls = fakeSupabase({ ...signedInAs("Manager"), [MEMBERS]: [200, [{ id: OTHER_ID }]] });
      expect((await send("DELETE", address, { token })).statusCode).toBe(403);
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("the only admin stays, also with force", async () => {
    for (const address of [`/team-members/${ID}`, `/team-members/${ID}?force=true`]) {
      const calls = fakeSupabase({ ...signedInAs("Admin", [ID]), [MEMBERS]: [200, [{ id: OTHER_ID }]] });
      const answer = await send("DELETE", address, { token });
      expect(answer.statusCode).toBe(409);
      expect(answer.json()).toEqual({ error: LAST_ADMIN });
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });

  test("removes their approval requests first, then the member", async () => {
    const calls = fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [200, [{ id: ID }]] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(200);
    expect(calls.filter(isWrite).map(toStep)).toEqual([
      "DELETE dc_post_approval_requests requested_by_team_member_id",
      "DELETE dc_team_members id",
    ]);
  });

  test("says when they are still linked, with a code for the second question", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: LINKED });
    const answer = await send("DELETE", `/team-members/${ID}`, { token });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().code).toBe("TEAM_MEMBER_STILL_LINKED");
  });

  test("force ends the seats, hands over the work and deletes, in this order", async () => {
    const calls = fakeSupabase({
      ...signedInAs("Admin", [ID, OTHER_ID]),
      [MEMBERS]: [200, [{ id: ID }]],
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
      "PATCH dc_tasks created_by_team_member_id",
      "PATCH dc_leads owner_id",
      "PATCH dc_tasks id",
      "POST dc_task_assignees on_conflict",
      "DELETE dc_task_assignees team_member_id",
      "DELETE dc_task_comments author_team_member_id",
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
      { created_by_team_member_id: OTHER_ID },
      { owner_id: OTHER_ID },
      { status: "done" },
      [{ task_id: TASK, team_member_id: OTHER_ID, created_at: SINCE }],
    ]);
  });

  test("only tasks they are the first assignee of go to the new owner, who may be on one already", async () => {
    const calls = fakeSupabase({
      ...signedInAs("Admin", [ID, OTHER_ID]),
      [MEMBERS]: [200, [{ id: ID }]],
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
      ...signedInAs("Admin", []),
      [MEMBERS]: [200, [{ id: OTHER_ID }]],
    });
    await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(calls.find((call) => call.path.includes("/dc_leads")).body).toEqual({ owner_id: OTHER_ID });
  });

  test("force changes nothing when there is nobody to take over", async () => {
    const calls = fakeSupabase({ ...signedInAs("Admin", []), [MEMBERS]: [200, []] });
    const answer = await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(answer.statusCode).toBe(409);
    expect(calls.filter(isWrite)).toHaveLength(0);
  });

  test("a delete that reached no row is a 404", async () => {
    fakeSupabase({ ...signedInAs("Admin"), [MEMBERS]: [200, []] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(404);
  });
});
