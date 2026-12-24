import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const PROFILES = "/rest/v1/dc_profiles";
const TASKS = "/rest/v1/dc_task_comments";
const PROJECTS = "/rest/v1/dc_project_messages";
const ME = "6f1c1d5e-0000-4000-8000-0000000000a1";
const CLIENT = "6f1c1d5e-0000-4000-8000-0000000000c1";

const token = await makeToken();
const signedInAs = ({ team_member_id = null, client_id = null }) => ({
  [PROFILES]: [200, [{ team_member_id, client_id, clients: { is_active: true } }]],
});
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const row = (id, created_at, about, body = "Hi") => ({ id, body, created_at, about });
const callsTo = (calls, table) => calls.filter((call) => call.path.startsWith(table)).map(params);

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the chat window", () => {
  test("has one row for each project and task, with its latest message, newest first", async () => {
    const launch = { id: "p1", title: "Launch" };
    fakeSupabase({
      ...signedInAs({ team_member_id: ME }),
      [PROJECTS]: [200, [row("m3", "2026-12-03", launch, "new"), row("m2", "2026-12-02", { id: "p2", title: "Reels" }), row("m1", "2026-12-01", launch, "old")]],
      [TASKS]: [200, [row("c1", "2026-12-01", { id: "t1", title: null })]],
    });
    const { projects, tasks } = (await send("GET", "/chats", { token })).json();
    expect(projects.map((chat) => [chat.id, chat.title, chat.body])).toEqual([["p1", "Launch", "new"], ["p2", "Reels", "Hi"]]);
    expect(tasks).toEqual([
      {
        id: "t1", message_id: "c1", kind: "task", about_id: "t1", title: "Task", body: "Hi", created_at: "2026-12-01",
        author_name: "Someone", is_client: false, is_mine: false,
      },
    ]);
  });

  test("a project where the person wrote shows the newest message of anybody, and who wrote it", async () => {
    const launch = { id: "p1", title: "Launch" };
    const mine = { ...row("m1", "2026-12-01", launch), author_team_member_id: ME, author: { member_name: "Asha" } };
    const reply = { ...row("m2", "2026-12-02", launch, "Yes"), author_client_id: CLIENT, author_client: { client_name: "Lotus" } };
    const calls = fakeSupabase({
      ...signedInAs({ team_member_id: ME }),
      [PROJECTS]: [200, [mine, reply]],
      [TASKS]: [200, []],
    });
    const { projects } = (await send("GET", "/chats", { token })).json();
    expect(projects).toMatchObject([{ id: "p1", message_id: "m2", body: "Yes", author_name: "Lotus", is_client: true, is_mine: false }]);
    expect(callsTo(calls, PROJECTS).some((query) => query.get("sm_project_id") === "in.(p1)")).toBe(true);
  });

  test("lists every mention, of tasks and projects together, newest first", async () => {
    const task = { id: "t1", title: "Edit reel" };
    fakeSupabase({
      ...signedInAs({ team_member_id: ME }),
      [PROJECTS]: [200, [row("m1", "2026-12-02", { id: "p1", title: null })]],
      [TASKS]: [200, [row("c2", "2026-12-03", task), row("c1", "2026-12-01", task)]],
    });
    const { mentions } = (await send("GET", "/chats", { token })).json();
    expect(mentions.map((chat) => [chat.id, chat.kind, chat.about_id, chat.title])).toEqual([
      ["c2", "task", "t1", "Edit reel"],
      ["m1", "project", "p1", "Project"],
      ["c1", "task", "t1", "Edit reel"],
    ]);
  });

  test("asks for the latest 40 of each, without deleted comments or work the person can't open", async () => {
    const calls = fakeSupabase({ ...signedInAs({ team_member_id: ME }), [PROJECTS]: [200, []], [TASKS]: [200, []] });
    await send("GET", "/chats", { token });
    const queries = [...callsTo(calls, PROJECTS), ...callsTo(calls, TASKS)];
    expect(queries).toHaveLength(4);
    for (const query of queries) {
      expect(query.get("order")).toBe("created_at.desc");
      expect(query.get("limit")).toBe("40");
      expect(query.get("select")).toContain("!inner");
    }
    expect(callsTo(calls, TASKS).map((query) => query.get("deleted_at"))).toEqual(["is.null", "is.null"]);
  });

  test("looks for the team member in the team columns, and for the client in the client columns", async () => {
    const people = [
      [{ team_member_id: ME, client_id: CLIENT }, "author_team_member_id", "mentioned_team_member_ids", ME],
      [{ client_id: CLIENT }, "author_client_id", "mentioned_client_ids", CLIENT],
    ];
    for (const [profile, author, mentioned, id] of people) {
      const calls = fakeSupabase({ ...signedInAs(profile), [PROJECTS]: [200, []], [TASKS]: [200, []] });
      await send("GET", "/chats", { token });
      for (const table of [PROJECTS, TASKS]) {
        const [wrote, mentions] = callsTo(calls, table);
        expect(wrote.get(author)).toBe(`eq.${id}`);
        expect(mentions.get(mentioned)).toBe(`cs.{${id}}`);
      }
    }
  });

  test("is empty for someone who is neither a team member nor a client", async () => {
    const calls = fakeSupabase(signedInAs({}));
    expect((await send("GET", "/chats", { token })).json()).toEqual({ projects: [], tasks: [], mentions: [] });
    expect(calls.every((call) => call.path.startsWith(PROFILES))).toBe(true);
  });

  test("answers an error when one of its lists fails, not a list with parts missing", async () => {
    fakeSupabase({
      ...signedInAs({ team_member_id: ME }),
      [PROJECTS]: [200, []],
      [TASKS]: [500, { code: "XX000", message: "secret", details: null }],
    });
    const answer = await send("GET", "/chats", { token });
    expect(answer.statusCode).toBe(500);
    expect(answer.body).not.toContain("secret");
  });

  test("needs a login", async () => {
    fakeSupabase();
    expect((await send("GET", "/chats")).statusCode).toBe(401);
  });
});
