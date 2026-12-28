import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [PROJECT, PLAN, CLIENT, MANAGER, ASHA] = ["f1", "e1", "c1", "a1", "a2"].map(id);

const PROJECT_RPC = "/rest/v1/rpc/dc_fetch_shared_project";
const PLAN_RPC = "/rest/v1/rpc/dc_fetch_shared_production_plan";
const PROFILES = "/rest/v1/dc_profiles";

const CLIENT_ROW = { id: CLIENT, client_name: "Acme", email: "owner@acme.in", phone: "99999", notes: "private" };
const ORGANISATION = { organisation_name: "Sunrise Media", email: "hello@sunrise.in", logo_url: null };
const NOBODY = { id: null, member_name: null };
const SHARED_PROJECT = {
  organisation: { ...ORGANISATION, task_prefix: "private" },
  project: { id: PROJECT, project_name: "Launch", client_id: CLIENT, share_token: "secret", committed_reels: 4 },
  client: CLIENT_ROW,
  manager: { id: MANAGER, member_name: "Mia" },
  posts: [
    { id: "late", post_title: "Late", status: "posted", script: "private", source_production_plan_item_id: "x" },
    { id: "early", post_title: "Early", status: "editing" },
  ],
};
const SHARED_PLAN = {
  organisation: { ...ORGANISATION, task_prefix: "private" },
  plan: { id: PLAN, plan_name: "July shoot", reels_count: 2, client_id: CLIENT, share_token: "secret" },
  client: CLIENT_ROW,
  manager: { id: MANAGER, member_name: "Mia" },
  shoot_incharge: NOBODY,
  items: [{ id: "first", item_name: "First", script: "Hello", production_plan_id: PLAN }, { id: "second" }],
};

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("opening a share link", () => {
  test("a guest gets the project with its posts in the order of the database", async () => {
    const calls = fakeSupabase({ [PROJECT_RPC]: [200, SHARED_PROJECT] });
    const { organisation, project, posts } = (await send("GET", "/share/projects/abc")).json();
    expect(organisation).toEqual(ORGANISATION);
    expect(project).toEqual({
      id: PROJECT,
      project_name: "Launch",
      clients: { id: CLIENT, client_name: "Acme" },
      team_members: { id: MANAGER, member_name: "Mia" },
    });
    expect(posts).toEqual([
      { id: "late", post_title: "Late", status: "posted" },
      { id: "early", post_title: "Early", status: "editing" },
    ]);
    expect(calls).toEqual([expect.objectContaining({ method: "POST", body: { p_token: "abc" } })]);
  });

  test("a guest gets the plan with its contents in the order of the database", async () => {
    fakeSupabase({ [PLAN_RPC]: [200, SHARED_PLAN] });
    const { organisation, plan, contents } = (await send("GET", "/share/plans/abc")).json();
    expect(organisation).toEqual(ORGANISATION);
    expect(plan).toEqual({
      id: PLAN,
      plan_name: "July shoot",
      reels_count: 2,
      clients: { id: CLIENT, client_name: "Acme" },
      manager: { id: MANAGER, member_name: "Mia" },
      shoot_incharge: null,
    });
    expect(contents).toEqual([{ id: "first", item_name: "First", script: "Hello" }, { id: "second" }]);
  });

  test("the answer holds only what the page shows", async () => {
    fakeSupabase({ [PROJECT_RPC]: [200, SHARED_PROJECT], [PLAN_RPC]: [200, SHARED_PLAN] });
    for (const url of ["/share/projects/abc", "/share/plans/abc"]) {
      const { body } = await send("GET", url);
      for (const hidden of ["owner@acme.in", "99999", "private", "share_token", "secret"]) {
        expect(body).not.toContain(hidden);
      }
    }
  });

  test("a project without a client, manager and posts still opens", async () => {
    const empty = { organisation: ORGANISATION, project: { id: PROJECT }, client: null, manager: NOBODY, posts: [] };
    fakeSupabase({ [PROJECT_RPC]: [200, empty] });
    const res = await send("GET", "/share/projects/abc");
    expect(res.json()).toEqual({
      organisation: ORGANISATION,
      project: { id: PROJECT, clients: null, team_members: null },
      posts: [],
    });
  });

  test("an unknown link is a 404, and a database fault is not", async () => {
    for (const url of ["/share/projects/abc", "/share/plans/abc"]) {
      fakeSupabase({ "/rest/v1/rpc": [200, null] });
      const unknown = await send("GET", url);
      expect([unknown.statusCode, unknown.json().error]).toEqual([404, "This share link is invalid."]);

      fakeSupabase({ "/rest/v1/rpc": [500, { message: "raw text", code: "XX000", details: null }] });
      const fault = await send("GET", url);
      expect([fault.statusCode, fault.json().error]).toEqual([500, "Something went wrong. Please try again."]);
    }
  });

  test("a login that ended does not matter, and is not passed on", async () => {
    fakeSupabase({ [PROJECT_RPC]: [200, SHARED_PROJECT] });
    const fetched = vi.spyOn(globalThis, "fetch");
    const ended = await makeToken({ expires: "-1h" });
    expect((await send("GET", "/share/projects/abc", { token: ended })).statusCode).toBe(200);
    const [, { headers }] = fetched.mock.calls[0];
    expect(new Headers(headers).get("authorization")).toBe(`Bearer ${process.env.SUPABASE_PUBLISHABLE_KEY}`);
  });

  test("300 links per address in 15 minutes, and nobody else is held up", async () => {
    fakeSupabase({ [PROJECT_RPC]: [200, SHARED_PROJECT] });
    const open = (address) => send("GET", "/share/projects/abc", { address });
    for (let i = 0; i < 300; i += 1) expect((await open("10.0.0.7")).statusCode).toBe(200);
    expect((await open("10.0.0.7")).statusCode).toBe(429);
    expect((await open("10.0.0.8")).statusCode).toBe(200);
  });
});

describe.each([
  { url: `/projects/sm/${PROJECT}/share-link`, rows: "/rest/v1/dc_sm_projects", missing: "Project not found." },
  { url: `/production-plans/${PLAN}/share-link`, rows: "/rest/v1/dc_production_plans", missing: "Production plan not found." },
])("the link of $rows", ({ url, rows, missing }) => {
  const signedInAs = (memberId, role) => ({
    [PROFILES]: [200, [{ team_members: memberId && memberWith(memberId, role) }]],
  });
  const writes = (calls) => calls.filter((call) => call.method === "PATCH");

  // Answers the reads of the row one after another: before and after the token is saved
  function answerRows(member, tokens) {
    const reads = tokens.map((share_token) => [200, [{ manager_id: MANAGER, share_token }]]);
    return fakeSupabase({
      ...member,
      [`PATCH ${rows}`]: [200, []],
      get [`GET ${rows}`]() {
        return reads.shift();
      },
    });
  }

  test("a token that is already there stays the same", async () => {
    for (const member of [signedInAs(ASHA, "Admin"), signedInAs(MANAGER, "Manager")]) {
      const calls = answerRows(member, ["old"]);
      expect((await send("POST", url, { token })).json()).toEqual({ share_token: "old" });
      expect(writes(calls)).toEqual([]);
    }
  });

  test("the first time, it saves a token only while there is none, and gives the one that was saved", async () => {
    // Someone else was faster, so the saved token is theirs
    const calls = answerRows(signedInAs(MANAGER, "Manager"), [null, "theirs"]);
    const res = await send("POST", url, { token });
    expect([res.statusCode, res.json()]).toEqual([200, { share_token: "theirs" }]);
    const [write] = writes(calls);
    expect(write.body).toEqual({ share_token: expect.stringMatching(/^[0-9a-f-]{36}$/) });
    expect(params(write).get("share_token")).toBe("is.null");
  });

  test("a token that could not be saved is an error, not a link", async () => {
    answerRows(signedInAs(MANAGER, "Editor/Designer"), [null, null]);
    const res = await send("POST", url, { token });
    expect([res.statusCode, res.json().error]).toEqual([403, "You don't have permission to do that."]);
  });

  test("only an admin or the manager of it gets the token, also when there is one", async () => {
    for (const member of [signedInAs(ASHA, "Manager"), signedInAs(null)]) {
      const calls = answerRows(member, ["old"]);
      const res = await send("POST", url, { token });
      expect([res.statusCode, res.body.includes("old")]).toEqual([403, false]);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("one that is gone or not theirs is a 404, and a guest is refused", async () => {
    fakeSupabase({ [rows]: [200, []] });
    const res = await send("POST", url, { token });
    expect([res.statusCode, res.json().error]).toEqual([404, missing]);
    expect((await send("POST", url)).statusCode).toBe(401);
  });
});
