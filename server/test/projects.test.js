import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [PROJECT, CLIENT, MANAGER, ASHA, RAVI, ADMIN] = ["f1", "c1", "a1", "a2", "a3", "a9"].map(id);

// Address, tables, and how each kind of project says that it is closed
const KINDS = [
  { kind: "sm", table: "dc_sm_projects", team: "dc_sm_project_team_members", open: { is_active: true }, closed: { is_active: false } },
  { kind: "dev", table: "dc_dev_projects", team: "dc_dev_project_team_members", open: { status: "active" }, closed: { status: "completed" } },
  { kind: "other", table: "dc_other_projects", team: "dc_other_project_team_members", open: { is_active: true }, closed: { is_active: false } },
];
const FORM = {
  project_name: " Launch ",
  client_id: CLIENT,
  manager_id: MANAGER,
  team_member_ids: [ASHA],
  start_date: "",
  eta_date: "2026-12-31",
  socials: {},
};
const ADMINS = { "/rest/v1/rpc/dc_fetch_admins": [200, [{ id: ADMIN, member_name: "Zoya" }]] };
const MY_PROJECTS = "/rest/v1/rpc/dc_my_project_ids";

const token = await makeToken();
const isWrite = (call) => call.method !== "GET" && !call.path.includes("/rpc/");
const toStep = ({ method, path }) => `${method} ${path.match(/v1\/(\w+)/)[1]}`;
const signedInAs = (id, role) => ({ "/rest/v1/dc_profiles": [200, [{ team_members: memberWith(id, role) }]] });
const row = (name, manager_id, memberIds) => ({
  id: name,
  project_name: name,
  manager_id,
  team: memberIds.map((member_id) => ({ member_id })),
});

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe.each(KINDS)("$kind projects", ({ kind, table, team, open, closed }) => {
  const url = `/projects/${kind}`;
  const rest = `/rest/v1/${table}`;
  const rows = [row("Managed", ASHA, []), row("On the team", MANAGER, [RAVI, ASHA])];
  const save = (body, method = "PUT") =>
    send(method, method === "PUT" ? `${url}/${PROJECT}` : url, { token, body: { ...FORM, ...open, ...body } });

  test("with \"own\" a member gets the ones they manage, work on or created, by name", async () => {
    const calls = fakeSupabase({ ...signedInAs(ASHA, "Manager"), [MY_PROJECTS]: [200, [PROJECT, RAVI]], [rest]: [200, rows] });
    const projects = (await send("GET", url, { token })).json();
    expect(projects.map((project) => project.project_name)).toEqual(["Managed", "On the team"]);
    expect(projects[1].team_member_ids).toEqual([RAVI, ASHA]);
    expect(projects[1]).not.toHaveProperty("team");

    const { path } = calls.find((call) => call.path.startsWith(rest));
    expect(path).toContain("order=project_name.asc");
    expect(path).toContain("team.ended_at=is.null");
    expect(new URL(path, "http://supabase").searchParams.get("id")).toBe(`in.(${PROJECT},${RAVI})`);
  });

  test("an admin gets every project", async () => {
    const calls = fakeSupabase({ ...signedInAs(ADMIN, "Admin"), [rest]: [200, rows] });
    expect((await send("GET", url, { token })).json()).toHaveLength(2);
    const { path } = calls.find((call) => call.path.startsWith(rest));
    expect(path).toContain(kind === "sm" ? "order=project_name.asc" : "order=updated_at.desc");
    expect(path).not.toContain("&id=");
  });

  test("a role that may not read projects, no role and no seat in the team ask for no project at all", async () => {
    for (const member of [memberWith(ASHA, "Sales Manager"), memberWith(ASHA), null]) {
      const calls = fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ team_members: member }]], [rest]: [200, []] });
      expect((await send("GET", url, { token })).json()).toEqual([]);
      expect(calls.find((call) => call.path.startsWith(rest)).path).toContain("&id=in.%28%29");
    }
  });

  test("a new project that the database refuses is a 403, and gets no team", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const calls = fakeSupabase({ [`POST ${rest}`]: [403, { code: "42501", message: "row-level security", details: null }] });
    const answer = await save({}, "POST");
    expect([answer.statusCode, answer.json().error]).toEqual([403, "You don't have permission to do that."]);
    expect(calls).toHaveLength(1);
  });

  test("the projects of a client come as row level security allows, by name", async () => {
    const calls = fakeSupabase({ [rest]: [200, rows] });
    expect((await send("GET", `${url}?client_id=${CLIENT}`, { token })).json()).toHaveLength(2);
    const asked = calls.filter((call) => call.path.startsWith(rest));
    expect(asked).toHaveLength(1);
    expect(asked[0].path).toContain(`client_id=eq.${CLIENT}`);
    expect(asked[0].path).toContain("order=project_name.asc");
    expect((await send("GET", `${url}?client_id=abc`, { token })).statusCode).toBe(400);
  });

  test("a project that is missing or not allowed is a 404, and no team row changes", async () => {
    for (const method of ["GET", "PUT", "DELETE"]) {
      const calls = fakeSupabase({ [rest]: [200, []] });
      const answer = await send(method, `${url}/${PROJECT}`, { token, body: { ...FORM, ...open } });
      expect(answer.statusCode).toBe(404);
      expect(answer.json()).toEqual({ error: "Project not found." });
      expect(calls.filter((call) => call.path.startsWith(`/rest/v1/${team}`))).toEqual([]);
    }
    expect((await send("GET", `${url}/abc`, { token })).statusCode).toBe(404);
  });

  test("a new project is saved first, then its team with every admin and without the manager", async () => {
    const calls = fakeSupabase({
      ...ADMINS,
      [`POST ${rest}`]: [201, { id: PROJECT }],
      [`GET /rest/v1/${team}`]: [200, []],
    });
    const answer = await save({ team_member_ids: [ASHA, ASHA, "", MANAGER] }, "POST");
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ id: PROJECT });

    const writes = calls.filter(isWrite);
    expect(writes.map(toStep)).toEqual([`POST ${table}`, `POST ${team}`, `POST ${team}`]);
    expect(writes[0].body).toMatchObject({ project_name: "Launch", start_date: null, eta_date: "2026-12-31" });
    expect(writes[1].body).toEqual({ project_id: PROJECT, member_id: ASHA });
    expect(writes[2].body).toEqual({ project_id: PROJECT, member_id: ADMIN });
  });

  test("an update ends who left and brings back who was there before, then saves the project", async () => {
    const calls = fakeSupabase({
      ...ADMINS,
      [`GET /rest/v1/${team}`]: [
        200,
        [
          { id: "ravi-row", member_id: RAVI, ended_at: null },
          { id: "asha-row", member_id: ASHA, ended_at: "2026-01-01" },
          { id: "admin-row", member_id: ADMIN, ended_at: null },
        ],
      ],
      [rest]: [200, [{ id: PROJECT }]],
    });
    expect((await save({})).statusCode).toBe(200);

    const writes = calls.filter(isWrite);
    expect(writes.map(toStep)).toEqual([`PATCH ${team}`, `PATCH ${team}`, `PATCH ${table}`]);
    expect(writes[0].path).toContain("id=eq.ravi-row");
    expect(writes[0].body).toEqual({ ended_at: expect.any(String) });
    expect(writes[1].path).toContain("id=eq.asha-row");
    expect(writes[1].body).toEqual({ ended_at: null, started_at: expect.any(String) });
  });

  test("closing a project ends its whole team", async () => {
    const calls = fakeSupabase({ [rest]: [200, [{ id: PROJECT }]] });
    expect((await save(closed)).statusCode).toBe(200);
    const writes = calls.filter(isWrite);
    expect(writes.map(toStep)).toEqual([`PATCH ${team}`, `PATCH ${table}`]);
    expect(writes[0].path).toContain(`project_id=eq.${PROJECT}&ended_at=is.null`);
  });

  test("a manager who hands the project over gets a success, though they can't read it any more", async () => {
    const calls = fakeSupabase({
      ...ADMINS,
      [`GET /rest/v1/${team}`]: [200, []],
      [`GET ${rest}`]: [200, [{ id: PROJECT }]],
      [`PATCH ${rest}`]: [200, [{ id: PROJECT }]],
    });
    const answer = await save({ manager_id: RAVI });
    expect(answer.statusCode).toBe(200);
    expect(toStep(calls.at(-1))).toBe(`PATCH ${table}`); // nothing is read after the hand-over
  });

  test("an update that reached no row is a 404", async () => {
    fakeSupabase({
      ...ADMINS,
      [`GET /rest/v1/${team}`]: [200, []],
      [`GET ${rest}`]: [200, [{ id: PROJECT }]],
      [`PATCH ${rest}`]: [200, []],
    });
    expect((await save({})).statusCode).toBe(404);
  });

  test("refuses values that are not valid before asking the database", async () => {
    const calls = fakeSupabase();
    const problems = [
      ["Project name is required.", { project_name: " ", client_id: "", manager_id: "" }],
      ["Client is required.", { client_id: "", manager_id: "" }],
      ["Manager is required.", { manager_id: "" }],
      ["Pick a client from the list.", { client_id: "abc" }],
      ["Pick team members from the list.", { team_member_ids: undefined }],
      ["Pick team members from the list.", { team_member_ids: ["abc"] }],
      ["Enter a valid due date.", { eta_date: "soon" }],
      kind === "dev"
        ? ["Pick a status from the list.", { status: "paused" }]
        : ["Pick active or inactive.", { is_active: "yes" }],
    ];
    for (const [error, values] of problems) {
      const answer = await save(values);
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error });
    }
    expect(calls).toEqual([]);
  });

  test("needs a login", async () => {
    fakeSupabase();
    expect((await send("GET", url)).statusCode).toBe(401);
  });
});
