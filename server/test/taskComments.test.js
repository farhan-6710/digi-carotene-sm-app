import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, OTHER, TASK, CLIENT, ID, PARENT] = ["a1", "a2", "b1", "c1", "e1", "e2"].map(id);
const COMMENTS = "/rest/v1/dc_task_comments";
const PROFILES = "/rest/v1/dc_profiles";
const TASKS = "/rest/v1/dc_tasks";
const ADDRESS = `/tasks/${TASK}/comments`;
const HELLO = { body: "  Hello @Sara  ", mentioned_team_member_ids: [OTHER], mentioned_client_ids: [CLIENT] };
const NOT_FOUND = { error: "Comment not found." };

const token = await makeToken();
const signedInAs = ({ team_member_id = null, client_id = null }) => ({
  [PROFILES]: [200, { team_member_id, client_id, clients: { is_active: true } }],
  [TASKS]: [200, { id: TASK }],
});
const TEAM = { ...signedInAs({ team_member_id: ME }), [`POST ${COMMENTS}`]: [201, { id: ID }] };
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const find = (calls, method) => calls.find((call) => call.method === method && call.path.startsWith(COMMENTS));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the comments of a task", () => {
  test("come oldest first, with a unique last sort column", async () => {
    const calls = fakeSupabase({ [COMMENTS]: [200, [{ id: ID, body: "Hi", deleted_at: null }]] });
    const answer = await send("GET", ADDRESS, { token });
    expect(answer.json()).toEqual([{ id: ID, body: "Hi", deleted_at: null }]);
    expect(params(calls[0]).get("task_id")).toBe(`eq.${TASK}`);
    expect(params(calls[0]).get("order")).toBe("created_at.asc,id.asc");
  });

  test("are all there when a task has more than 1,000", async () => {
    fakeSupabase({
      [`${COMMENTS}?select=`]: [200, Array.from({ length: 1000 }, (_, number) => ({ id: number, body: "x" }))],
    });
    const realFetch = globalThis.fetch;
    vi.stubGlobal("fetch", (input, options) =>
      String(input).includes("offset=1000") ? Response.json([{ id: "newest" }]) : realFetch(input, options),
    );
    const rows = (await send("GET", ADDRESS, { token })).json();
    expect(rows).toHaveLength(1001);
    expect(rows.at(-1)).toEqual({ id: "newest" });
  });

  test("come without the text of a deleted one, and nobody's mentions are sent", async () => {
    const calls = fakeSupabase({
      [COMMENTS]: [200, [{ id: ID, body: "A secret", deleted_at: "2026-12-01" }, { id: PARENT, body: "Hi", deleted_at: null }]],
    });
    const answer = await send("GET", ADDRESS, { token });
    expect(answer.body).not.toContain("secret");
    expect(answer.json()).toEqual([
      { id: ID, body: "", deleted_at: "2026-12-01" },
      { id: PARENT, body: "Hi", deleted_at: null },
    ]);
    expect(params(calls[0]).get("select")).not.toContain("mentioned");
  });

  test("come with the author as an object or null", async () => {
    const rows = [
      { id: ID, author: { member_name: "Asha" }, author_client: null },
      { id: PARENT, author: null, author_client: { client_name: "Bloom" } },
    ];
    fakeSupabase({ [COMMENTS]: [200, rows] });
    expect((await send("GET", ADDRESS, { token })).json()).toEqual(rows);
  });
});

describe("writing a comment", () => {
  test("takes the author from the login, never from the request", async () => {
    const calls = fakeSupabase(TEAM);
    const body = { ...HELLO, task_id: OTHER, author_team_member_id: OTHER, author_client_id: CLIENT, edited_at: "2020-01-01" };
    expect((await send("POST", ADDRESS, { token, body })).statusCode).toBe(201);
    expect(find(calls, "POST").body).toEqual({
      task_id: TASK,
      author_team_member_id: ME,
      author_client_id: null,
      body: "Hello @Sara",
      parent_comment_id: null,
      mentioned_team_member_ids: [OTHER],
      mentioned_client_ids: [CLIENT],
    });
  });

  test("saves a client as the client", async () => {
    const calls = fakeSupabase({ ...signedInAs({ client_id: CLIENT }), [COMMENTS]: [201, { id: ID }] });
    expect((await send("POST", ADDRESS, { token, body: { body: "Hi" } })).statusCode).toBe(201);
    expect(find(calls, "POST").body).toMatchObject({
      author_team_member_id: null, author_client_id: CLIENT, mentioned_team_member_ids: [], mentioned_client_ids: [],
    });
  });

  test("is refused for a login that is neither", async () => {
    const calls = fakeSupabase(signedInAs({}));
    expect((await send("POST", ADDRESS, { token, body: HELLO })).statusCode).toBe(403);
    expect(find(calls, "POST")).toBeUndefined();
  });

  test("needs text, and ids of people", async () => {
    const calls = fakeSupabase(TEAM);
    for (const body of [{}, { body: "  " }, { body: 5 }]) {
      const answer = await send("POST", ADDRESS, { token, body });
      expect([answer.statusCode, answer.json()]).toEqual([400, { error: "Comment cannot be empty." }]);
    }
    for (const mentions of [{ mentioned_team_member_ids: ["Sara"] }, { mentioned_client_ids: CLIENT }]) {
      expect((await send("POST", ADDRESS, { token, body: { body: "Hi", ...mentions } })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("is a 404 for a task that the user may not see", async () => {
    const calls = fakeSupabase({ ...TEAM, [TASKS]: [200, []] });
    expect((await send("POST", ADDRESS, { token, body: HELLO })).statusCode).toBe(404);
    expect(find(calls, "POST")).toBeUndefined();
  });
});

describe("a reply", () => {
  const REPLY = { body: "Yes", parent_comment_id: PARENT };

  test("is saved under a comment of the same task that is not a reply itself", async () => {
    const calls = fakeSupabase({ ...TEAM, [`GET ${COMMENTS}`]: [200, [{ id: PARENT }]] });
    expect((await send("POST", ADDRESS, { token, body: REPLY })).statusCode).toBe(201);
    const query = params(find(calls, "GET"));
    expect([query.get("id"), query.get("task_id"), query.get("parent_comment_id")]).toEqual([
      `eq.${PARENT}`, `eq.${TASK}`, "is.null",
    ]);
    expect(find(calls, "POST").body.parent_comment_id).toBe(PARENT);
  });

  test("is a 404 under a comment of another task, a reply, or a broken id", async () => {
    const calls = fakeSupabase({ ...TEAM, [`GET ${COMMENTS}`]: [200, []] });
    for (const parent_comment_id of [PARENT, "abc", 5]) {
      const answer = await send("POST", ADDRESS, { token, body: { ...REPLY, parent_comment_id } });
      expect([answer.statusCode, answer.json()]).toEqual([404, NOT_FOUND]);
    }
    expect(find(calls, "POST")).toBeUndefined();
  });
});

describe("changing a comment", () => {
  test("saves the text and the mentions, and marks it as edited", async () => {
    const calls = fakeSupabase({ [COMMENTS]: [200, [{ id: ID }]] });
    const body = { ...HELLO, author_team_member_id: OTHER, task_id: OTHER, deleted_at: null };
    expect((await send("PUT", `/task-comments/${ID}`, { token, body })).statusCode).toBe(200);
    const call = find(calls, "PATCH");
    expect(call.body).toEqual({
      body: "Hello @Sara", mentioned_team_member_ids: [OTHER], mentioned_client_ids: [CLIENT], edited_at: expect.any(String),
    });
    expect(params(call).get("deleted_at")).toBe("is.null");
  });

  test("is refused without text", async () => {
    const calls = fakeSupabase();
    expect((await send("PUT", `/task-comments/${ID}`, { token, body: { body: "" } })).statusCode).toBe(400);
    expect(calls).toHaveLength(0);
  });

  test("is a 404 when nothing changed: it is missing, deleted or someone else's", async () => {
    fakeSupabase({ [COMMENTS]: [200, []] });
    const answer = await send("PUT", `/task-comments/${ID}`, { token, body: HELLO });
    expect([answer.statusCode, answer.json()]).toEqual([404, NOT_FOUND]);
  });
});

describe("deleting a comment", () => {
  test("only marks it as deleted, so its replies stay", async () => {
    const calls = fakeSupabase({ [COMMENTS]: [200, [{ id: ID }]] });
    expect((await send("DELETE", `/task-comments/${ID}`, { token })).json()).toEqual({ success: true });
    expect(find(calls, "PATCH").body).toEqual({ deleted_at: expect.any(String) });
    expect(find(calls, "DELETE")).toBeUndefined();
  });

  test("is a 404 when nothing was deleted", async () => {
    fakeSupabase({ [COMMENTS]: [200, []] });
    expect((await send("DELETE", `/task-comments/${ID}`, { token })).statusCode).toBe(404);
  });
});

test("comments need a login", async () => {
  for (const [method, address] of [["GET", ADDRESS], ["POST", ADDRESS], ["PUT", `/task-comments/${ID}`], ["DELETE", `/task-comments/${ID}`]]) {
    expect((await send(method, address)).statusCode).toBe(401);
  }
});
