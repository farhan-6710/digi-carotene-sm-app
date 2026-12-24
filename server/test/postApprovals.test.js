import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [POST, PROJECT, OTHER_PROJECT, MANAGER, ASHA, ADMIN, REQUEST] = ["e1", "f1", "f2", "a1", "a2", "a9", "b1"].map(id);

const POSTS = "/rest/v1/dc_posts";
const REQUESTS = "/rest/v1/dc_post_approval_requests";
const NOTIFICATIONS = "/rest/v1/dc_notifications";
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
  projects: { project_name: "Skin", manager_id: MANAGER, clients: { client_name: "Acme" } },
  requester: { member_name: "Asha" },
};

const token = await makeToken();
const signedInAs = (memberId, team_role) => ({
  "/rest/v1/dc_profiles": [200, [{ team_members: { id: memberId, team_role } }]],
});
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const steps = (calls) => calls.filter((call) => call.method !== "GET").map(({ method, path }) => `${method} ${path.split("?")[0]}`);
const review = (body) => send("PUT", `/post-approvals/${REQUEST}`, { token, body });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("the requests to review", () => {
  test("an admin sees all that are pending, others those of the projects they manage, oldest first", async () => {
    for (const [memberId, role, manager] of [[ADMIN, "admin", null], [MANAGER, "manager", `eq.${MANAGER}`]]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), [REQUESTS]: [200, [ROW]] });
      expect((await send("GET", "/post-approvals", { token })).json()).toEqual([
        { id: REQUEST, post_payload: SAVED_POST, created_at: "2026-12-02", project_name: "Skin", client_name: "Acme", requested_by_name: "Asha" },
      ]);
      expect(params(calls[1]).get("status")).toBe("eq.pending");
      expect(params(calls[1]).get("projects.manager_id")).toBe(manager);
      expect(params(calls[1]).get("order")).toBe("created_at.asc,id.asc");
    }
  });

  test("the count follows the same rule and is right above 1,000", async () => {
    for (const [memberId, role, manager] of [[ADMIN, "admin", null], [MANAGER, "manager", `eq.${MANAGER}`]]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), [REQUESTS]: [200, null, { "content-range": "*/1234" }] });
      expect((await send("GET", "/post-approvals/count", { token })).json()).toEqual({ count: 1234 });
      expect(calls[1].method).toBe("HEAD");
      expect(params(calls[1]).get("status")).toBe("eq.pending");
      expect(params(calls[1]).get("projects.manager_id")).toBe(manager);
    }
  });

  test("someone outside the team has none", async () => {
    fakeSupabase({ "/rest/v1/dc_profiles": [200, [{ team_members: null }]] });
    expect((await send("GET", "/post-approvals", { token })).json()).toEqual([]);
    expect((await send("GET", "/post-approvals/count", { token })).json()).toEqual({ count: 0 });
  });
});

describe("approving", () => {
  const answers = { [`GET ${REQUESTS}`]: [200, [ROW]], [`POST ${POSTS}`]: [201, { id: POST }], [NOTIFICATIONS]: [200, null] };

  test("creates the post, then saves the review, then clears the notifications of all reviewers", async () => {
    const calls = fakeSupabase({ ...signedInAs(MANAGER, "manager"), ...answers, [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]] });
    expect((await review({ status: "approved", reviewed_by_team_member_id: ADMIN })).statusCode).toBe(200);
    expect(steps(calls)).toEqual([`POST ${POSTS}`, `PATCH ${REQUESTS}`, `PATCH ${NOTIFICATIONS}`]);

    const [post, request, notifications] = calls.slice(-3);
    expect(post.body).toMatchObject({ project_id: PROJECT, post_title: "Launch", to_be_posted_time: "10:00 AM" });
    expect(params(request).get("status")).toBe("eq.pending");
    expect(request.body).toEqual({
      status: "approved", approved_post_id: POST, reviewed_by_team_member_id: MANAGER,
      reviewed_at: expect.any(String), rejection_reason: null,
    });
    expect(params(notifications).get("related_id")).toBe(`eq.${REQUEST}`);
    expect(params(notifications).get("status")).toBe("eq.unread");
    expect(params(notifications).has("recipient_team_member_id")).toBe(false);
    expect(notifications.body).toEqual({ status: "read", read_at: expect.any(String) });
  });

  test("at the same moment as someone else leaves one post: the second is removed again", async () => {
    const calls = fakeSupabase({
      ...signedInAs(ADMIN, "admin"), ...answers, [`PATCH ${REQUESTS}`]: [200, []], [`DELETE ${POSTS}`]: [200, []],
    });
    const answer = await review({ status: "approved" });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().error).toBe("Approval request is no longer pending.");
    expect(steps(calls)).toEqual([`POST ${POSTS}`, `PATCH ${REQUESTS}`, `DELETE ${POSTS}`]);
    expect(params(calls.at(-1)).get("id")).toBe(`eq.${POST}`);
  });

  test("checks the saved values, and uses the project of the request", async () => {
    const withPost = (post_payload) => ({ ...signedInAs(ADMIN, "admin"), ...answers, [`GET ${REQUESTS}`]: [200, [{ ...ROW, post_payload }]] });
    let calls = fakeSupabase(withPost({ ...SAVED_POST, postLinks: { instagram: "javascript:alert(1)" } }));
    expect((await review({ status: "approved" })).statusCode).toBe(400);
    expect(steps(calls)).toEqual([]);

    calls = fakeSupabase({ ...withPost({ ...SAVED_POST, projectId: OTHER_PROJECT }), [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]] });
    await review({ status: "approved" });
    expect(calls.find((call) => call.method === "POST").body.project_id).toBe(PROJECT);
  });

  test("stands when the notifications can't be cleared", async () => {
    fakeSupabase({
      ...signedInAs(ADMIN, "admin"), ...answers, [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]],
      [NOTIFICATIONS]: [500, { code: "XX000", message: "boom" }],
    });
    expect((await review({ status: "approved" })).statusCode).toBe(200);
  });
});

test("rejecting saves the reason without spaces, or null, and makes no post", async () => {
  for (const [reason, saved] of [[" Too late ", "Too late"], ["  ", null], [undefined, null]]) {
    const calls = fakeSupabase({
      ...signedInAs(ADMIN, "admin"), [`GET ${REQUESTS}`]: [200, [ROW]], [`PATCH ${REQUESTS}`]: [200, [{ id: REQUEST }]],
    });
    expect((await review({ status: "rejected", rejection_reason: reason })).statusCode).toBe(200);
    expect(steps(calls)).toEqual([`PATCH ${REQUESTS}`, `PATCH ${NOTIFICATIONS}`]);
    expect(calls.at(-2).body).toMatchObject({ status: "rejected", rejection_reason: saved, reviewed_by_team_member_id: ADMIN });
  }
});

test("only an admin or the project manager may review, and only a pending request", async () => {
  const pending = { [`GET ${REQUESTS}`]: [200, [ROW]] };
  for (const [answers, status] of [
    [{ ...signedInAs(ASHA, "sm_executive"), ...pending }, 403],
    [{ ...signedInAs(ASHA, "manager"), ...pending }, 403],
    [{ "/rest/v1/dc_profiles": [200, [{ team_members: null }]], ...pending }, 403],
    [{ ...signedInAs(ADMIN, "admin"), [`GET ${REQUESTS}`]: [200, []] }, 409],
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
