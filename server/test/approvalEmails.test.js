import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { emailError, fakeEmail } from "./fakeEmail";
import { memberWith, memberWithout, ROLES } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, RAVI, SARA, ADMIN, POST, PROJECT, REQUEST, PLAN, ITEM] = [
  "a1", "a2", "a3", "a4", "a9", "e1", "f1", "b1", "e2", "d1",
].map(id);

const TEAM = "/rest/v1/dc_team_members";
const REQUESTS = "/rest/v1/dc_post_approval_requests";
const ITEMS = "/rest/v1/dc_production_plan_items";
const PLANS = "/rest/v1/dc_production_plans";

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const signedInAs = (role) => ({
  "/rest/v1/dc_profiles": [
    200,
    { team_members: memberWith(ME, role), team_member: { id: ME, member_name: "Me" }, client: null },
  ],
  "/rest/v1/rpc/dc_my_project_ids": [200, [PROJECT]],
});
const withEmail = (member, email) => ({ ...member, email });

// Whose addresses were looked up. The fake database answers everyone, the real one only these
const mailedIds = (calls) => {
  const lookups = calls.filter((call) => call.path.startsWith(TEAM) && params(call).has("id"));
  return lookups.map((call) => params(call).get("id").slice(4, -1).split(","));
};
// Give an email that should not go out the time to do so
const waitABit = () => new Promise((resolve) => setTimeout(resolve, 30));

let logged;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("a post for a past day", () => {
  const FORM = {
    projectId: PROJECT,
    postTitle: " Launch ",
    postType: "reel",
    socials: null,
    postLinks: {},
    toBePostedOn: { date: "2020-01-02", time: "10:00 AM" },
    posted: null,
    status: "editing",
  };
  const project = { id: PROJECT, client_id: id("c1"), manager_id: RAVI, created_by: null, team: [] };
  const database = (people, change) => ({
    ...signedInAs("SM Executive"),
    "/rest/v1/dc_sm_projects": [200, { ...project, ...change }],
    [TEAM]: [200, people],
    [`POST ${REQUESTS}`]: [201, null],
    "POST /rest/v1/dc_posts": [201, { id: POST }],
  });
  const create = (change) => send("POST", "/posts", { token, body: { ...FORM, ...change } });

  test("asks those who may approve it, with a button to the requests", async () => {
    const emails = fakeEmail();
    fakeSupabase(database([withEmail(memberWith(RAVI, "Manager"), "ravi@example.com")]));
    expect((await create()).json()).toEqual({ needs_approval: true });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(emails[0].to[0].address).toBe("ravi@example.com");
    expect(emails[0].subject).toBe('Me asks you to approve the post "Launch"');
    expect(emails[0].html).toContain('href="http://localhost:5173/team-portal/notifications"');
  });

  test("a role that reads only its own posts is asked as manager, creator or team member of the project", async () => {
    for (const change of [
      { manager_id: ASHA },
      { created_by: ASHA },
      { team: [{ member_id: ASHA }] },
    ]) {
      const emails = fakeEmail();
      const people = [withEmail(memberWith(ASHA, "Manager"), "asha@example.com"), memberWith(SARA, "Manager")];
      const calls = fakeSupabase(database(people, change));
      await create();
      await vi.waitFor(() => expect(emails).toHaveLength(1));
      expect(mailedIds(calls)).toEqual([[ASHA]]);
      const lookup = calls.filter((call) => call.path.startsWith("/rest/v1/dc_sm_projects")).at(-1);
      expect(params(lookup).get("team.ended_at")).toBe("is.null");
    }
  });

  test("a role that reads every post is asked for every project, a role that can't approve never", async () => {
    const { permissions } = ROLES.Manager;
    const readsAll = { is_admin: false, permissions: { ...permissions, posts: { ...permissions.posts, read: "all" } } };
    const emails = fakeEmail();
    const people = [
      withEmail(memberWith(ADMIN, "Admin"), "admin@example.com"),
      withEmail({ id: SARA, role: readsAll }, "sara@example.com"),
      memberWith(RAVI, "SM Executive"),
      memberWith(ASHA),
    ];
    const calls = fakeSupabase(database(people, { team: [{ member_id: ASHA }] }));
    await create();
    await vi.waitFor(() => expect(emails).toHaveLength(2));
    expect(mailedIds(calls)).toEqual([[ADMIN, SARA]]);
  });

  test("a post that needs no approval, or a request that was not saved, sends nothing", async () => {
    const emails = fakeEmail();
    const people = [withEmail(memberWith(RAVI, "Manager"), "ravi@example.com")];
    fakeSupabase(database(people));
    expect((await create({ toBePostedOn: { date: "2999-01-02", time: "10:00 AM" } })).statusCode).toBe(201);
    fakeSupabase({ ...database(people), [`POST ${REQUESTS}`]: [500, { message: "down" }] });
    expect((await create()).statusCode).toBe(500);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("is saved as a request also when the email or the lookup fails", async () => {
    const people = [withEmail(memberWith(RAVI, "Manager"), "ravi@example.com")];
    const emails = fakeEmail(() => {
      throw emailError("ETIMEDOUT");
    });
    fakeSupabase(database(people));
    expect((await create()).statusCode).toBe(201);
    await vi.waitFor(() => expect(emails).toHaveLength(1));

    fakeSupabase({ ...database(people), [TEAM]: [500, { message: "down" }] });
    expect((await create()).statusCode).toBe(201);
    await vi.waitFor(() => expect(logged).toHaveBeenCalledWith("An email alert failed: down"));
  });
});

describe("the answer to a post request", () => {
  const ROW = {
    id: REQUEST,
    project_id: PROJECT,
    requested_by_team_member_id: ASHA,
    post_payload: {
      projectId: PROJECT,
      postTitle: "Launch",
      postType: "reel",
      toBePostedOn: { date: "2026-12-01", time: "10:00 AM" },
      status: "editing",
    },
    projects: { project_name: "Skin", clients: null },
    requester: { member_name: "Asha" },
  };
  const database = (reviewed = [{ id: REQUEST }]) => ({
    ...signedInAs("Manager"),
    [`GET ${REQUESTS}`]: [200, [ROW]],
    [`PATCH ${REQUESTS}`]: [200, reviewed],
    "POST /rest/v1/dc_posts": [201, { id: POST }],
    "DELETE /rest/v1/dc_posts": [200, []],
    [TEAM]: [200, [withEmail(memberWith(ASHA, "SM Executive"), "asha@example.com")]],
  });
  const review = (body) => send("PUT", `/post-approvals/${REQUEST}`, { token, body });

  test("goes to the person who asked: approved opens the new post", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database());
    expect((await review({ status: "approved" })).json()).toEqual({ success: true });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(mailedIds(calls)).toEqual([[ASHA]]);
    expect(emails[0].subject).toBe('Me approved your post "Launch"');
    expect(emails[0].html).toContain(`href="http://localhost:5173/team-portal/posts/${POST}"`);
  });

  test("rejected opens the posts, and the reason is not in the email", async () => {
    const emails = fakeEmail();
    fakeSupabase(database());
    await review({ status: "rejected", rejection_reason: "Too late" });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(emails[0].subject).toBe('Me rejected your post "Launch"');
    expect(emails[0].html).toContain('href="http://localhost:5173/team-portal/posts"');
    expect(JSON.stringify(emails)).not.toContain("Too late");
  });

  test("sends nothing when someone else answered first", async () => {
    const emails = fakeEmail();
    fakeSupabase(database([]));
    for (const status of ["approved", "rejected"]) expect((await review({ status })).statusCode).toBe(409);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("sends nothing when the role of that person can't open posts any more", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase({ ...database(), [TEAM]: [200, [withEmail(memberWithout(ASHA, "posts"), "asha@example.com")]] });
    await review({ status: "approved" });
    await vi.waitFor(() => expect(mailedIds(calls)).toEqual([[ASHA]]));
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("is saved also when the email fails", async () => {
    const emails = fakeEmail(() => {
      throw emailError("EENVELOPE", "550 no such user");
    });
    fakeSupabase(database());
    expect((await review({ status: "approved" })).statusCode).toBe(200);
    await vi.waitFor(() => expect(emails).toHaveLength(1));
  });

  test("the list of requests does not show the id of the person who asked", async () => {
    fakeSupabase(database());
    expect((await send("GET", "/post-approvals", { token })).body).not.toContain(ASHA);
  });
});

describe("the approvals of plan content", () => {
  const APPROVED = { manager_approval: "approved", shoot_incharge_approval: "approved", client_approval: "approved" };
  const WAITS = { ...APPROVED, client_approval: "pending" };
  const REJECTED = { ...APPROVED, client_approval: "rejected" };
  const plan = { plan_name: "July", manager_id: ASHA, shoot_incharge_id: RAVI, team: [{ member_id: SARA }, { member_id: ADMIN }] };
  const people = [withEmail(memberWith(ASHA, "Manager"), "asha@example.com")];
  // unfinished: the contents of the plan that still miss an approval
  const database = (before, after, { unfinished = [], change, ...answers } = {}) => ({
    ...signedInAs("Manager"),
    [`GET ${ITEMS}?select=id&`]: [200, unfinished],
    [`GET ${ITEMS}`]: [200, [before]],
    [`PATCH ${ITEMS}`]: [200, [{ id: ITEM, production_plan_id: PLAN, item_name: "Hook", ...after }]],
    [PLANS]: [200, { ...plan, ...change }],
    "/rest/v1/rpc/dc_fetch_admins": [200, [{ id: ADMIN, member_name: "Boss" }]],
    [TEAM]: [200, people],
    ...answers,
  });
  const save = (body = {}) => send("PUT", `/production-plans/contents/${ITEM}`, { token, body });

  test("rejected content goes to the manager, the shoot incharge and the team now, without the admins", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database(WAITS, REJECTED));
    expect((await save({ client_approval: "rejected" })).statusCode).toBe(200);
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(emails[0].subject).toBe('Me rejected content in the plan "July"');
    expect(emails[0].html).toContain(`href="http://localhost:5173/team-portal/plans/${PLAN}"`);
    expect(mailedIds(calls)).toEqual([[ASHA, RAVI, SARA]]);
    expect(params(calls.find((call) => call.path.startsWith(`${PLANS}?`))).get("team.ended_at")).toBe("is.null");
  });

  test("someone whose role can't open plans gets none", async () => {
    const emails = fakeEmail();
    const team = [withEmail(memberWithout(RAVI, "productionPlans"), "ravi@example.com"), ...people];
    fakeSupabase(database(WAITS, REJECTED, { [TEAM]: [200, team] }));
    await save({ client_approval: "rejected" });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    await waitABit();
    expect(emails.map((email) => email.to[0].address)).toEqual(["asha@example.com"]);
  });

  test("an admin who is the manager of the plan does get it", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database(WAITS, REJECTED, { change: { manager_id: ADMIN } }));
    await save({ client_approval: "rejected" });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(mailedIds(calls)).toEqual([[ADMIN, RAVI, SARA]]);
  });

  test("a client who rejects or gives the last approval is named, although they can't read the roles", async () => {
    const client = {
      "/rest/v1/dc_profiles": [200, { team_member: null, client: { client_name: "Acme" } }],
      [TEAM]: [200, [{ id: ASHA, email: "asha@example.com", role: null }]],
    };
    for (const [after, subject] of [
      [REJECTED, 'Acme rejected content in the plan "July"'],
      [APPROVED, 'Acme gave the last approval for the plan "July"'],
    ]) {
      const emails = fakeEmail();
      fakeSupabase(database(WAITS, after, client));
      await save({ client_approval: after.client_approval });
      await vi.waitFor(() => expect(emails).toHaveLength(1));
      expect(emails[0].subject).toBe(subject);
    }
  });

  test("the last approval of the whole plan is told, looking at the contents of this plan", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database(WAITS, APPROVED));
    await save({ client_approval: "approved" });
    await vi.waitFor(() => expect(emails).toHaveLength(1));
    expect(emails[0].subject).toBe('Me gave the last approval for the plan "July"');
    const lookup = params(calls.find((call) => call.path.startsWith(`${ITEMS}?select=id&`)));
    expect(lookup.get("production_plan_id")).toBe(`eq.${PLAN}`);
    expect(lookup.get("or")).toBe(
      "(manager_approval.neq.approved,shoot_incharge_approval.neq.approved,client_approval.neq.approved)",
    );
  });

  test("nothing is sent when it is not the last approval, is taken back or was there already", async () => {
    const emails = fakeEmail();
    for (const [before, after, options] of [
      [WAITS, APPROVED, { unfinished: [{ id: id("d2") }] }],
      [{ ...WAITS, manager_approval: "pending" }, WAITS],
      [APPROVED, WAITS],
      [REJECTED, WAITS],
      [APPROVED, APPROVED],
      [REJECTED, REJECTED],
    ]) {
      const calls = fakeSupabase(database(before, after, options));
      expect((await save({ client_approval: after.client_approval })).statusCode).toBe(200);
      await waitABit();
      expect(mailedIds(calls)).toEqual([]);
    }
    expect(emails).toEqual([]);
  });

  test("a change that was refused sends nothing, and a failing email does not stop the save", async () => {
    let emails = fakeEmail();
    fakeSupabase(database(WAITS, REJECTED, { [`PATCH ${ITEMS}`]: [400, { code: "P0001", message: "Only the client." }] }));
    expect((await save({ client_approval: "rejected" })).statusCode).toBe(400);
    await waitABit();
    expect(emails).toEqual([]);

    emails = fakeEmail(() => {
      throw emailError("ETIMEDOUT");
    });
    fakeSupabase(database(WAITS, REJECTED));
    expect((await save({ client_approval: "rejected" })).statusCode).toBe(200);
    await vi.waitFor(() => expect(emails).toHaveLength(1));
  });
});
