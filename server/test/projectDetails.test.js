import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [PROJECT, CLIENT, MANAGER, ASHA] = ["f1", "c1", "a1", "a2"].map(id);
const SM = "/rest/v1/dc_sm_projects";
const FORM = { project_name: "Launch", client_id: CLIENT, manager_id: MANAGER, team_member_ids: [], socials: {} };

const token = await makeToken();
const signedIn = { "/rest/v1/dc_profiles": [200, [{ team_members: memberWith(ASHA, "Manager") }]] };
const found = { [SM]: [200, [{ id: PROJECT }]], "/rest/v1/": [200, []] };

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("committed counts of a social media project", () => {
  const save = (counts) => send("PUT", `/projects/sm/${PROJECT}`, { token, body: { ...FORM, ...counts } });

  test("are 0 when they were not sent", async () => {
    const calls = fakeSupabase(found);
    await save({ committed_reels: 4 });
    expect(calls.at(-1).body).toMatchObject({
      committed_single_posts: 0,
      committed_carousels: 0,
      committed_reels: 4,
      committed_stories: 0,
      committed_videos: 0,
    });
    expect(calls.at(-1).body).not.toHaveProperty("is_active");
  });

  test("are whole numbers from 0. The first wrong one is in the message", async () => {
    fakeSupabase();
    for (const wrong of [-1, 1.5, "abc"]) {
      const answer = await save({ committed_carousels: wrong, committed_reels: -2 });
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error: "Carousels must be a whole number 0 or greater." });
    }
  });
});

describe("social links", () => {
  const save = (body) => send("PUT", `/projects/sm/${PROJECT}/socials`, { token, body });

  test("are the only column that changes, and the team stays as it is", async () => {
    const calls = fakeSupabase(found);
    const answer = await save({ socials: { instagram: " instagram.com/bloom ", facebook: " ", tiktok: "x" }, is_active: false });
    expect(answer.statusCode).toBe(200);
    expect(calls).toHaveLength(1);
    expect(calls[0].body).toEqual({ socials: { instagram: "instagram.com/bloom" } });
  });

  test("that run code are refused, also in a development project", async () => {
    const calls = fakeSupabase();
    const link = " JavaScript:alert(1)";
    const body = { ...FORM, status: "active", production_url: link };
    expect((await save({ socials: { google: link } })).statusCode).toBe(400);
    expect((await send("POST", "/projects/dev", { token, body })).json()).toEqual({ error: "Enter a valid web address." });
    expect(calls).toEqual([]);
  });

  test("must be sent, and the project must exist", async () => {
    fakeSupabase({ [SM]: [200, []] });
    expect((await save({})).statusCode).toBe(400);
    expect((await save({ socials: {} })).statusCode).toBe(404);
  });
});

test("?all=true gives every social media project that row level security allows, without asking for the own ones", async () => {
  const calls = fakeSupabase({ ...signedIn, [SM]: [200, [{ id: PROJECT, team: [] }]] });
  expect((await send("GET", "/projects/sm?all=true", { token })).json()).toEqual([{ id: PROJECT, team_member_ids: [] }]);
  expect(calls.some((call) => call.path.includes("/rpc/"))).toBe(false);
});

test("a development project is active only with the status active", async () => {
  fakeSupabase({
    ...signedIn,
    "/rest/v1/dc_dev_projects": [200, [{ status: "active", team: [] }, { status: "completed", team: [] }]],
  });
  const projects = (await send("GET", `/projects/dev?client_id=${CLIENT}`, { token })).json();
  expect(projects.map((project) => project.is_active)).toEqual([true, false]);
});

test("a project with posts cannot be deleted", async () => {
  fakeSupabase({ [SM]: [409, { code: "23503", message: "violates foreign key constraint" }] });
  const answer = await send("DELETE", `/projects/sm/${PROJECT}`, { token });
  expect(answer.statusCode).toBe(409);
  expect(answer.json().error).toBe("This project has scheduled posts. Remove or reassign those posts first.");
});

describe("assigning a team member to a project", () => {
  const TEAM = "/rest/v1/dc_dev_project_team_members";
  const DEV = "/rest/v1/dc_dev_projects";
  const assign = (member_id = ASHA) =>
    send("POST", "/projects/dev/assignments", { token, body: { project_id: PROJECT, member_id } });

  test("adds a new row", async () => {
    const calls = fakeSupabase({ [DEV]: [200, [{ manager_id: MANAGER, team: [] }]], [TEAM]: [201, { id: id("e1") }] });
    expect((await assign()).statusCode).toBe(201);
    expect(calls.at(-1).body).toEqual({ project_id: PROJECT, member_id: ASHA });
  });

  test("says why it is not possible", async () => {
    const already = "This team member is already actively assigned to this project.";
    fakeSupabase({ [DEV]: [200, []] });
    expect((await assign()).json()).toEqual({ error: "Development project not found." });
    fakeSupabase({ [DEV]: [200, [{ manager_id: MANAGER, team: [{ member_id: ASHA }] }]] });
    expect((await assign(MANAGER)).json()).toEqual({ error: "This member is already the project manager." });
    expect((await assign()).json()).toEqual({ error: already });
    fakeSupabase({ [DEV]: [200, [{ manager_id: MANAGER, team: [] }]], [TEAM]: [409, { code: "23505", message: "x" }] });
    expect((await assign()).json()).toEqual({ error: already });
  });

  test("ends only an active assignment", async () => {
    const calls = fakeSupabase({ [TEAM]: [200, [{ id: id("e1") }]] });
    expect((await send("DELETE", `/projects/dev/assignments/${id("e1")}`, { token })).statusCode).toBe(200);
    expect(calls[0].method).toBe("PATCH");
    expect(calls[0].path).toContain("ended_at=is.null");
    fakeSupabase({ [TEAM]: [200, []] });
    expect((await send("DELETE", `/projects/dev/assignments/${id("e1")}`, { token })).statusCode).toBe(404);
  });

  test("knows only the three kinds of projects", async () => {
    const calls = fakeSupabase();
    for (const kind of ["tv", "constructor"]) {
      expect((await send("POST", `/projects/${kind}/assignments`, { token })).statusCode).toBe(404);
    }
    expect(calls).toEqual([]);
  });
});

test("the projects of a team member come from all three kinds, the newest assignment first", async () => {
  fakeSupabase({
    "/rest/v1/dc_sm_project_team_members": [200, [{ id: "old", started_at: "2026-01-01T00:00:00Z", ended_at: null }]],
    "/rest/v1/dc_other_project_team_members": [200, [{ id: "new", started_at: "2026-02-01T00:00:00Z", ended_at: null }]],
    "/rest/v1/dc_sm_projects": [200, [{ id: "b", project_name: "Bloom" }]],
    "/rest/v1/dc_dev_projects": [200, [{ id: "a", project_name: "App" }]],
    "/rest/v1/": [200, []],
  });
  const { assignments, managedProjects } = (await send("GET", `/team-members/${ASHA}/projects`, { token })).json();
  expect(assignments.map((row) => [row.id, row.project_kind])).toEqual([["new", "other"], ["old", "sm"]]);
  expect(managedProjects.map((row) => [row.project_name, row.project_kind])).toEqual([["App", "dev"], ["Bloom", "sm"]]);
});
