import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [POST, PROJECT, OTHER_PROJECT, MANAGER, ASHA, ADMIN, REQUEST] = ["e1", "f1", "f2", "a1", "a2", "a9", "b1"].map(id);

const POSTS = "/rest/v1/dc_posts";
const MY_PROJECTS = "/rest/v1/rpc/dc_my_project_ids";
const REQUESTS = "/rest/v1/dc_post_approval_requests";
const SAVED_POST = {
  projectId: PROJECT,
  postTitle: "Launch",
  postType: "reel",
  socials: null,
  postLinks: {},
  toBePostedOn: { date: "2026-12-01", time: "10:00 AM" },
  posted: null,
  status: "editing",
};
const ROW = {
  id: REQUEST,
  project_id: PROJECT,
  post_payload: SAVED_POST,
  created_at: "2026-12-02",
  projects: { project_name: "Skin", clients: { client_name: "Acme" } },
  requester: { member_name: "Asha" },
};

const token = await makeToken();
const signedInAs = (memberId, role) => ({
  "/rest/v1/dc_profiles": [200, [{ team_members: memberWith(memberId, role) }]],
  [MY_PROJECTS]: [200, [PROJECT, OTHER_PROJECT]],
});
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const steps = (calls) => calls.filter((call) => call.method !== "GET" && call.path.split("?")[0] !== MY_PROJECTS).map(({ method, path }) => `${method} ${path.split("?")[0]}`);
const review = (body) => send("PUT", `/post-approvals/${REQUEST}`, { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the requests to review", () => {
  test("a role that reads every post sees all that wait, another one those of its own projects, oldest first", async () => {
    for (const [memberId, role, projects] of [[ADMIN, "Admin", null], [MANAGER, "Manager", `in.(${PROJECT},${OTHER_PROJECT})`]]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), [REQUESTS]: [200, [ROW]] });
      expect((await send("GET", "/post-approvals", { token })).json()).toEqual([
        { id: REQUEST, post_payload: SAVED_POST, created_at: "2026-12-02", project_name: "Skin", client_name: "Acme", requested_by_name: "Asha" },
      ]);
      expect(params(calls.at(-1)).get("status")).toBe("eq.pending");
      expect(params(calls.at(-1)).get("project_id")).toBe(projects);
      expect(params(calls.at(-1)).get("order")).toBe("created_at.asc,id.asc");
    }
  });

  test("the count follows the same rule and is right above 1,000", async () => {
    for (const [memberId, role, projects] of [[ADMIN, "Admin", null], [MANAGER, "Manager", `in.(${PROJECT},${OTHER_PROJECT})`]]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), [REQUESTS]: [200, null, { "content-range": "*/1234" }] });
      expect((await send("GET", "/post-approvals/count", { token })).json()).toEqual({ count: 1234 });
      expect(calls.at(-1).method).toBe("HEAD");
      expect(params(calls.at(-1)).get("status")).toBe("eq.pending");
      expect(params(calls.at(-1)).get("project_id")).toBe(projects);
    }
  });

  test("who may not approve posts has none, also not their own requests", async () => {
    for (const member of [memberWith(ASHA, "SM Executive"), memberWith(ASHA), null]) {
      const calls = fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ team_members: member }]], [REQUESTS]: [200, [ROW]] });
      expect((await send("GET", "/post-approvals", { token })).json()).toEqual([]);
      expect((await send("GET", "/post-approvals/count", { token })).json()).toEqual({ count: 0 });
      expect(calls.some((call) => call.path.startsWith(REQUESTS))).toBe(false);
    }
  });
});

describe("approving", () => {
  const answers = { [`GET ${REQUESTS}`]: [200, [ROW]], [`POST ${POSTS}`]: [201, { id: POST }] };

  test("creates the post, then saves the review", async () => {
    const calls = fakeSupabase({ ...signedInAs(MANAGER, "Manager"), ...answers, [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]] });
    expect((await review({ status: "approved", reviewed_by_team_member_id: ADMIN })).statusCode).toBe(200);
    expect(steps(calls)).toEqual([`POST ${POSTS}`, `PATCH ${REQUESTS}`]);

    const [post, request] = calls.slice(-2);
    expect(post.body).toMatchObject({ project_id: PROJECT, post_title: "Launch", to_be_posted_time: "10:00 AM" });
    expect(params(request).get("status")).toBe("eq.pending");
    expect(request.body).toEqual({
      status: "approved", approved_post_id: POST, reviewed_by_team_member_id: MANAGER,
      reviewed_at: expect.any(String), rejection_reason: null,
    });
  });

  test("at the same moment as someone else leaves one post: the second is removed again", async () => {
    const calls = fakeSupabase({
      ...signedInAs(ADMIN, "Admin"), ...answers, [`PATCH ${REQUESTS}`]: [200, []], [`DELETE ${POSTS}`]: [200, []],
    });
    const answer = await review({ status: "approved" });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().error).toBe("Approval request is no longer pending.");
    expect(steps(calls)).toEqual([`POST ${POSTS}`, `PATCH ${REQUESTS}`, `DELETE ${POSTS}`]);
    expect(params(calls.at(-1)).get("id")).toBe(`eq.${POST}`);
  });

  test("checks the saved values, and uses the project of the request", async () => {
    const withPost = (post_payload) => ({ ...signedInAs(ADMIN, "Admin"), ...answers, [`GET ${REQUESTS}`]: [200, [{ ...ROW, post_payload }]] });
    let calls = fakeSupabase(withPost({ ...SAVED_POST, postLinks: { instagram: "javascript:alert(1)" } }));
    expect((await review({ status: "approved" })).statusCode).toBe(400);
    expect(steps(calls)).toEqual([]);

    calls = fakeSupabase({ ...withPost({ ...SAVED_POST, projectId: OTHER_PROJECT }), [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]] });
    await review({ status: "approved" });
    expect(calls.find((call) => call.method === "POST").body.project_id).toBe(PROJECT);
  });
});

test("rejecting saves the reason without spaces, or null, and makes no post", async () => {
  for (const [reason, saved] of [[" Too late ", "Too late"], ["  ", null], [undefined, null]]) {
    const calls = fakeSupabase({
      ...signedInAs(ADMIN, "Admin"), [`GET ${REQUESTS}`]: [200, [ROW]], [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]],
    });
    expect((await review({ status: "rejected", rejection_reason: reason })).statusCode).toBe(200);
    expect(steps(calls)).toEqual([`PATCH ${REQUESTS}`]);
    expect(calls.at(-1).body).toMatchObject({ status: "rejected", rejection_reason: saved, reviewed_by_team_member_id: ADMIN });
  }
});

test("only who may approve posts may review, and only a request that waits on a project they reach", async () => {
  const pending = { [`GET ${REQUESTS}`]: [200, [ROW]] };
  for (const [answers, status] of [
    [{ ...signedInAs(ASHA, "SM Executive"), ...pending }, 403],
    [{ ...signedInAs(ASHA, "Editor/Designer"), ...pending }, 403],
    [{ ...signedInAs(ASHA, "Manager"), [`GET ${REQUESTS}`]: [200, []] }, 409],
    [{ "/rest/v1/dc_profiles": [200, [{ team_members: null }]], ...pending }, 403],
    [{ ...signedInAs(ADMIN, "Admin"), [`GET ${REQUESTS}`]: [200, []] }, 409],
  ]) {
    for (const body of [{ status: "approved" }, { status: "rejected" }]) {
      const calls = fakeSupabase(answers);
      expect((await review(body)).statusCode).toBe(status);
      expect(steps(calls)).toEqual([]);
    }
  }
  expect((await review({ status: "pending" })).statusCode).toBe(400);
  expect((await send("PUT", "/post-approvals/abc", { token, body: { status: "approved" } })).statusCode).toBe(404);
});

test("the approvals need a login", async () => {
  fakeSupabase();
  for (const address of ["/post-approvals", "/post-approvals/count"]) expect((await send("GET", address)).statusCode).toBe(401);
});
