import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const MEMBERS = "/rest/v1/team_members";
const ID = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER_ID = "6f1c1d5e-0000-4000-8000-0000000000a2";
const ASHA = { member_name: " Asha ", email: " Asha@Agency.CO ", mobile_number: "", team_role: "editor" };
const LINKED = [409, { code: "23503", message: "violates foreign key constraint" }];

const token = await makeToken();
const isWrite = (call) => call.method !== "GET";
// Such as "PATCH leads owner_id"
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
      "/rest/v1/rpc/link_profile_by_email": [500, { message: "boom" }],
    });
    const answer = await send("POST", "/team-members", { token, body: ASHA });
    expect(answer.statusCode).toBe(201);
    expect(calls[0].body).toEqual({
      member_name: "Asha",
      email: "asha@agency.co",
      mobile_number: null,
      team_role: "editor",
    });
    expect(calls[1].body).toEqual({ lookup_email: "asha@agency.co" });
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
  test("removes their approval requests first, then the member", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, [{ id: ID }]] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(200);
    expect(calls.map(toStep)).toEqual([
      "DELETE post_approval_requests requested_by_team_member_id",
      "DELETE team_members id",
    ]);
  });

  test("says when they are still linked, with a code for the second question", async () => {
    fakeSupabase({ [MEMBERS]: LINKED });
    const answer = await send("DELETE", `/team-members/${ID}`, { token });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().code).toBe("TEAM_MEMBER_STILL_LINKED");
  });

  test("force ends the seats, hands over the work and deletes, in this order", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, [{ id: OTHER_ID }]] });
    const answer = await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(answer.statusCode).toBe(200);

    const writes = calls.filter(isWrite);
    expect(writes.map(toStep)).toEqual([
      "PATCH sm_project_team_members member_id",
      "PATCH dev_project_team_members member_id",
      "PATCH other_project_team_members member_id",
      "PATCH production_plan_team_members member_id",
      "PATCH sm_projects manager_id",
      "PATCH other_projects manager_id",
      "PATCH dev_projects manager_id",
      "PATCH production_plans manager_id",
      "PATCH production_plans shoot_incharge_id",
      "PATCH leads owner_id",
      "PATCH tasks assigned_to_team_member_id",
      "PATCH tasks created_by_team_member_id",
      "DELETE task_assignees team_member_id",
      "DELETE task_comments author_team_member_id",
      "DELETE project_messages author_team_member_id",
      "DELETE post_approval_requests requested_by_team_member_id",
      "DELETE team_members id",
    ]);
    for (const call of writes) expect(call.path).toContain(`=eq.${ID}`);
    for (const seat of writes.slice(0, 4)) expect(seat.path).toContain("ended_at=is.null");
    expect(writes.slice(4, 12).map((call) => call.body)).toEqual([
      { is_active: false, manager_id: OTHER_ID },
      { is_active: false, manager_id: OTHER_ID },
      { status: "inactive", manager_id: OTHER_ID },
      { manager_id: OTHER_ID },
      { shoot_incharge_id: null },
      { owner_id: OTHER_ID },
      { status: "done", assigned_to_team_member_id: OTHER_ID },
      { created_by_team_member_id: OTHER_ID },
    ]);
  });

  test("without another admin the first other member takes over", async () => {
    const calls = fakeSupabase({
      [`GET ${MEMBERS}?select=id&id=neq.${ID}&order=member_name.asc&limit=1&team_role=eq.admin`]: [200, []],
      [MEMBERS]: [200, [{ id: OTHER_ID }]],
    });
    await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(calls.find((call) => call.path.includes("/leads")).body).toEqual({ owner_id: OTHER_ID });
  });

  test("force changes nothing when there is nobody to take over", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, []] });
    const answer = await send("DELETE", `/team-members/${ID}?force=true`, { token });
    expect(answer.statusCode).toBe(409);
    expect(calls.filter(isWrite)).toHaveLength(0);
  });

  test("a delete that reached no row is a 404", async () => {
    fakeSupabase({ [MEMBERS]: [200, []] });
    expect((await send("DELETE", `/team-members/${ID}`, { token })).statusCode).toBe(404);
  });
});
