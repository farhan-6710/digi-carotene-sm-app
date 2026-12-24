import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const MESSAGES = "/rest/v1/dc_project_messages";
const PROFILES = "/rest/v1/dc_profiles";
const PROJECTS = "/rest/v1/dc_sm_projects";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const OTHER = "6f1c1d5e-0000-4000-8000-0000000000a2";
const CLIENT = "6f1c1d5e-0000-4000-8000-0000000000c1";
const PROJECT = "6f1c1d5e-0000-4000-8000-0000000000b1";
const ID = "6f1c1d5e-0000-4000-8000-0000000000e1";
const HELLO = { project_id: PROJECT, body: "  Hello @Sara  ", mentioned_team_member_ids: [OTHER], mentioned_client_ids: [] };

const token = await makeToken();
const signedInAs = ({ team_member_id = null, client_id = null }) => ({
  [PROFILES]: [200, [{ team_member_id, client_id, clients: { is_active: true } }]],
  [PROJECTS]: [200, [{ id: PROJECT }]],
});
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const saved = (calls) => calls.find((call) => call.method === "POST")?.body;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the messages of a project", () => {
  test("come oldest first, with a unique last sort column", async () => {
    const calls = fakeSupabase({ [MESSAGES]: [200, [{ id: ID }]] });
    const answer = await send("GET", `/messages?project_id=${PROJECT}`, { token });
    expect(answer.json()).toEqual([{ id: ID }]);
    expect(params(calls[0]).get("sm_project_id")).toBe(`eq.${PROJECT}`);
    expect(params(calls[0]).get("order")).toBe("created_at.asc,id.asc");
  });

  test("are all there when a chat has more than 1,000", async () => {
    const page = Array.from({ length: 1000 }, (_, id) => ({ id }));
    fakeSupabase({ [MESSAGES]: [200, page] });
    const realFetch = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) =>
      String(input).includes("offset=1000") ? Response.json([{ id: "newest" }]) : realFetch(input, options),
    );
    const rows = (await send("GET", `/messages?project_id=${PROJECT}`, { token })).json();
    expect(rows).toHaveLength(1001);
    expect(rows.at(-1)).toEqual({ id: "newest" });
  });

  test("need a valid project id", async () => {
    const calls = fakeSupabase();
    for (const address of ["/messages", "/messages?project_id=abc"]) {
      expect((await send("GET", address, { token })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("writing a message", () => {
  test("takes the author from the login, never from the request", async () => {
    const calls = fakeSupabase({ ...signedInAs({ team_member_id: ME }), [MESSAGES]: [201, { id: ID }] });
    const body = { ...HELLO, author_team_member_id: OTHER, author_client_id: CLIENT, created_at: "2020-01-01" };
    expect((await send("POST", "/messages", { token, body })).statusCode).toBe(201);
    expect(saved(calls)).toEqual({
      sm_project_id: PROJECT,
      author_team_member_id: ME,
      author_client_id: null,
      body: "Hello @Sara",
      mentioned_team_member_ids: [OTHER],
      mentioned_client_ids: [],
    });
  });

  test("saves a client as the client", async () => {
    const calls = fakeSupabase({ ...signedInAs({ client_id: CLIENT }), [MESSAGES]: [201, { id: ID }] });
    await send("POST", "/messages", { token, body: HELLO });
    expect(saved(calls)).toMatchObject({ author_team_member_id: null, author_client_id: CLIENT });
  });

  test("has one author when a login is both a team member and a client: the team member", async () => {
    const calls = fakeSupabase({
      ...signedInAs({ team_member_id: ME, client_id: CLIENT }),
      [MESSAGES]: [201, { id: ID }],
    });
    await send("POST", "/messages", { token, body: HELLO });
    expect(saved(calls)).toMatchObject({ author_team_member_id: ME, author_client_id: null });
  });

  test("is refused for a login that is neither", async () => {
    const calls = fakeSupabase(signedInAs({}));
    const answer = await send("POST", "/messages", { token, body: HELLO });
    expect(answer.statusCode).toBe(403);
    expect(answer.json()).toEqual({ error: "Only team members and clients can write messages." });
    expect(saved(calls)).toBeUndefined();
  });

  test("is a 404 for a project the person can't see, and a 403 when the database refuses it", async () => {
    fakeSupabase({ ...signedInAs({ team_member_id: ME }), [PROJECTS]: [200, []] });
    expect((await send("POST", "/messages", { token, body: HELLO })).statusCode).toBe(404);

    const refused = { code: "42501", message: "new row violates row-level security policy", details: null };
    fakeSupabase({ ...signedInAs({ team_member_id: ME }), [MESSAGES]: [403, refused] });
    const answer = await send("POST", "/messages", { token, body: HELLO });
    expect(answer.statusCode).toBe(403);
    expect(answer.json()).toEqual({ error: "You don't have permission to do that." });
  });
});

test("a message needs a text, and mentions are lists of ids", async () => {
  const calls = fakeSupabase();
  const problems = [
    ["Message cannot be empty.", { body: "  \n " }],
    ["Message cannot be empty.", { body: undefined }],
    ["Message cannot be empty.", { body: 5 }],
    ["Pick the people to mention from the list.", { mentioned_team_member_ids: "all" }],
    ["Pick the people to mention from the list.", { mentioned_team_member_ids: ["Sara"] }],
    ["Pick the people to mention from the list.", { mentioned_client_ids: [[CLIENT]] }],
    ["Pick the people to mention from the list.", { mentioned_client_ids: null }],
  ];
  for (const [error, values] of problems) {
    for (const [method, address] of [["POST", "/messages"], ["PUT", `/messages/${ID}`]]) {
      const answer = await send(method, address, { token, body: { ...HELLO, ...values } });
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error });
    }
  }
  expect((await send("POST", "/messages", { token, body: { ...HELLO, project_id: "abc" } })).statusCode).toBe(400);
  expect(calls).toHaveLength(0);
});

test("editing changes only the text and the mentions, and ignores every other field", async () => {
  const calls = fakeSupabase({ [MESSAGES]: [200, [{ id: ID }]] });
  const body = { ...HELLO, id: OTHER, sm_project_id: OTHER, author_team_member_id: OTHER, author_client_id: CLIENT };
  expect((await send("PUT", `/messages/${ID}`, { token, body })).statusCode).toBe(200);
  expect(calls[0].body).toEqual({
    body: "Hello @Sara",
    mentioned_team_member_ids: [OTHER],
    mentioned_client_ids: [],
  });
  expect(params(calls[0]).get("id")).toBe(`eq.${ID}`);
});

test("deleting removes the one message", async () => {
  const calls = fakeSupabase({ [MESSAGES]: [200, [{ id: ID }]] });
  expect((await send("DELETE", `/messages/${ID}`, { token })).json()).toEqual({ success: true });
  expect(calls[0].method).toBe("DELETE");
  expect(params(calls[0]).get("id")).toBe(`eq.${ID}`);
});

test("a message that is gone or someone else's is a 404, and so is a broken id", async () => {
  const calls = fakeSupabase({ [MESSAGES]: [200, []] });
  for (const method of ["PUT", "DELETE"]) {
    const answer = await send(method, `/messages/${ID}`, { token, body: HELLO });
    expect(answer.statusCode).toBe(404);
    expect(answer.json()).toEqual({ error: "Message not found." });
    expect((await send(method, "/messages/abc", { token, body: HELLO })).statusCode).toBe(404);
  }
  expect(calls).toHaveLength(2);
});

test("the messages need a login", async () => {
  fakeSupabase();
  expect((await send("GET", `/messages?project_id=${PROJECT}`)).statusCode).toBe(401);
});
