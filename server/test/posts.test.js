import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [POST, PROJECT, OTHER_PROJECT, CLIENT, MANAGER, ASHA, ADMIN, ITEM, REQUEST] = [
  "e1", "f1", "f2", "c1", "a1", "a2", "a9", "d1", "b1",
].map(id);

const POSTS = "/rest/v1/dc_posts";
const PROJECTS = "/rest/v1/dc_sm_projects";
const REQUESTS = "/rest/v1/dc_post_approval_requests";
const NOTIFICATIONS = "/rest/v1/dc_notifications";

// 22 December 2026, 11:50 at night in India. The server's own clock says 18:20 on that day
const NOW = "2026-12-22T18:20:00Z";
const FORM = {
  projectId: PROJECT,
  postTitle: "Launch",
  postType: "reel",
  socials: ["Instagram"],
  postLinks: { instagram: "" },
  toBePostedOn: { date: "2026-12-23", time: "10:00 AM" },
  posted: null,
  status: "editing",
};
const PAST = { ...FORM, toBePostedOn: { date: "2026-12-22", time: "7:00 PM" } };
const ROW = { id: POST, project_id: PROJECT, projects: { project_name: "Skin", clients: { client_name: "Acme" } } };

const token = await makeToken({ expires: "10 years" }); // the tests change the clock
const signedInAs = (memberId, team_role) => ({
  "/rest/v1/dc_profiles": [200, [{ team_members: { id: memberId, team_role } }]],
});
const project = (projectId, manager_id, memberIds = []) => ({
  id: projectId,
  project_name: "Skin",
  manager_id,
  clients: { client_name: "Acme" },
  team: memberIds.map((member_id) => ({ member_id })),
});
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, path) => calls.filter((call) => call.path.startsWith(path));
const writes = (calls) => calls.filter((call) => call.method !== "GET");

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(NOW) });
});
afterEach(() => vi.useRealTimers());

describe("the list of posts", () => {
  const projects = [project(PROJECT, MANAGER, [ASHA]), project(OTHER_PROJECT, MANAGER)];

  test("an admin sees the posts of every project, with the names of project and client", async () => {
    const calls = fakeSupabase({ ...signedInAs(ADMIN, "admin"), [POSTS]: [200, [ROW]] });
    const posts = (await send("GET", "/posts?from=2026-12-01&to=2026-12-31", { token })).json();
    expect(posts).toEqual([{ id: POST, project_id: PROJECT, project_name: "Skin", client_name: "Acme" }]);

    const query = params(callsTo(calls, POSTS)[0]);
    expect(query.has("project_id")).toBe(false);
    expect(query.getAll("to_be_posted_date")).toEqual(["gte.2026-12-01", "lte.2026-12-31"]);
    expect(query.get("order")).toBe("to_be_posted_date.asc,to_be_posted_time.asc,id.asc");
  });

  test("other members see the posts of the projects they manage or work on", async () => {
    for (const [memberId, role, ids] of [
      [ASHA, "sm_executive", [PROJECT]],
      [MANAGER, "manager", [PROJECT, OTHER_PROJECT]],
    ]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), [PROJECTS]: [200, projects], [POSTS]: [200, []] });
      await send("GET", "/posts", { token });
      expect(params(callsTo(calls, PROJECTS)[0]).get("team.ended_at")).toBe("is.null");
      expect(params(callsTo(calls, POSTS)[0]).get("project_id")).toBe(`in.(${ids})`);
    }
  });

  test("without projects, or outside the team, it is empty and not all posts", async () => {
    for (const answers of [
      { ...signedInAs(ASHA, "sm_executive"), [PROJECTS]: [200, [project(PROJECT, MANAGER)]] },
      { "/rest/v1/dc_profiles": [200, [{ team_members: null }]] },
    ]) {
      const calls = fakeSupabase({ ...answers, [POSTS]: [200, [ROW]] });
      expect((await send("GET", "/posts", { token })).json()).toEqual([]);
      expect(callsTo(calls, POSTS)).toEqual([]);
    }
  });

  test("all, by project and by client come as row level security allows, also for a client login", async () => {
    const answers = { [PROJECTS]: [200, [{ id: PROJECT }, { id: OTHER_PROJECT }]], [POSTS]: [200, []] };
    for (const [address, wanted] of [
      ["/posts?all=true&status=posted", null],
      ["/posts?all=true&from=2026-12-01&to=2026-12-31", null],
      [`/posts?project_id=${PROJECT}`, `in.(${PROJECT})`],
      [`/posts?client_id=${CLIENT}`, `in.(${PROJECT},${OTHER_PROJECT})`],
    ]) {
      const calls = fakeSupabase(answers);
      expect((await send("GET", address, { token })).statusCode).toBe(200);
      expect(callsTo(calls, "/rest/v1/dc_profiles")).toEqual([]);
      expect(params(callsTo(calls, POSTS)[0]).get("project_id")).toBe(wanted);
    }
    const calls = fakeSupabase({ [PROJECTS]: [200, []] });
    expect((await send("GET", `/posts?client_id=${CLIENT}`, { token })).json()).toEqual([]);
    expect(callsTo(calls, POSTS)).toEqual([]);
  });

  test("goes on past 1,000 rows", async () => {
    const calls = fakeSupabase({ [`${POSTS}?`]: [200, Array(1000).fill(ROW)] });
    // The third page is not full, so it is the last
    const fakeFetch = globalThis.fetch;
    vi.stubGlobal("fetch", async (input, options) => {
      const answer = await fakeFetch(input, options);
      return String(input).includes("offset=2000") ? Response.json([ROW]) : answer;
    });
    expect((await send("GET", "/posts?all=true", { token })).json()).toHaveLength(2001);
    expect(calls.map((call) => params(call).get("offset"))).toEqual(["0", "1000", "2000"]);
  });

  test("refuses broken filters", async () => {
    const calls = fakeSupabase();
    for (const query of ["from=today", "to=1", "project_id=1", "client_id=x", "status=Posted"]) {
      expect((await send("GET", `/posts?${query}`, { token })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});

describe("a new post", () => {
  const own = { [PROJECTS]: [200, [project(PROJECT, MANAGER, [ASHA])]] };
  const saved = { [`POST ${POSTS}`]: [201, ROW], [`POST ${REQUESTS}`]: [201, { id: REQUEST, requester: { member_name: "Asha" } }] };
  const create = (body) => send("POST", "/posts", { token, body });

  test("saves only the known columns, and empty content as null", async () => {
    const calls = fakeSupabase({ ...signedInAs(ASHA, "sm_executive"), ...own, ...saved });
    const answer = await create({ ...FORM, postTitle: "  ", script: "", referenceLink: "https://a.in", id: "x", created_at: "x" });
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toMatchObject({ id: POST, project_name: "Skin", client_name: "Acme" });
    expect(writes(calls)).toHaveLength(1);
    expect(writes(calls)[0].body).toEqual({
      project_id: PROJECT, post_title: null, post_type: "reel", socials: ["Instagram"], post_links: { instagram: "" },
      to_be_posted_date: "2026-12-23", to_be_posted_time: "10:00 AM", posted_date: null, posted_time: null, status: "editing",
      content_pillar: null, context_description: null, script: null, reference_link: "https://a.in",
      shoot_date: null, shoot_notes: null, source_production_plan_item_id: null,
    });
  });

  test("of an SM executive with a time that is over becomes an approval request, never a post", async () => {
    const calls = fakeSupabase({
      ...signedInAs(ASHA, "sm_executive"),
      ...own,
      ...saved,
      "/rest/v1/dc_team_members": [200, [{ id: ADMIN }, { id: ASHA }]],
      [NOTIFICATIONS]: [201, null],
    });
    const answer = await create({ ...PAST, needs_approval: false });
    expect(answer.json()).toEqual({ needs_approval: true });
    expect(callsTo(calls, POSTS)).toEqual([]);

    const [request, notifications] = writes(calls);
    expect(request.body).toEqual({
      status: "pending", project_id: PROJECT, requested_by_team_member_id: ASHA, post_payload: PAST,
    });
    // The admins and the project manager, not the person who asks
    expect(notifications.body.map((row) => row.recipient_team_member_id)).toEqual([ADMIN, MANAGER]);
    expect(notifications.body[0]).toEqual({
      recipient_team_member_id: ADMIN, notification_type: "approval", title: "Post approval requested",
      message: "Asha requested approval for “Launch” on Acme · Skin.", related_id: REQUEST, status: "unread",
    });
  });

  test("the request stands when its notifications fail", async () => {
    fakeSupabase({
      ...signedInAs(ASHA, "sm_executive"), ...own, ...saved,
      "/rest/v1/dc_team_members": [500, { code: "XX000", message: "boom", details: "" }],
    });
    expect((await create(PAST)).statusCode).toBe(201);
  });

  test("with a time that is over is a normal post for a manager, an admin, and content of a plan", async () => {
    for (const [memberId, role, body] of [
      [MANAGER, "manager", PAST],
      [ADMIN, "admin", PAST],
      [ASHA, "sm_executive", { ...PAST, sourceProductionPlanItemId: ITEM }],
    ]) {
      const calls = fakeSupabase({ ...signedInAs(memberId, role), ...own, ...saved });
      expect((await create(body)).json().id).toBe(POST);
      expect(callsTo(calls, REQUESTS)).toEqual([]);
    }
  });

  test("is over by the clock in India, around midnight too", async () => {
    const needsApproval = async (now, date, time) => {
      vi.setSystemTime(new Date(now));
      fakeSupabase({ ...signedInAs(ASHA, "sm_executive"), ...own, ...saved, "/rest/v1/dc_team_members": [200, []] });
      return (await create({ ...FORM, toBePostedOn: { date, time } })).json().needs_approval === true;
    };
    // 23:50 on the 22nd in India
    expect(await needsApproval("2026-12-22T18:20:00Z", "2026-12-22", "11:49 PM")).toBe(true);
    expect(await needsApproval("2026-12-22T18:20:00Z", "2026-12-23", "12:00 AM")).toBe(false);
    // 00:10 on the 23rd in India, while it is still the 22nd in UTC
    expect(await needsApproval("2026-12-22T18:40:00Z", "2026-12-23", "12:00 AM")).toBe(true);
    expect(await needsApproval("2026-12-22T18:40:00Z", "2026-12-22", "7:00 PM")).toBe(true);
    expect(await needsApproval("2026-12-22T18:40:00Z", "2026-12-23", "12:30 AM")).toBe(false);
  });

  test("needs a project that the member manages or works on", async () => {
    for (const rows of [[], [project(PROJECT, MANAGER)]]) {
      const calls = fakeSupabase({ ...signedInAs(ASHA, "sm_executive"), [PROJECTS]: [200, rows] });
      const answer = await create(FORM);
      expect(answer.statusCode).toBe(400);
      expect(answer.json().error).toBe("Please select a valid project or create one first.");
      expect(writes(calls)).toEqual([]);
    }
  });

  test("refuses values that are missing or not in the lists, and links that run code", async () => {
    const calls = fakeSupabase();
    const wrong = {
      "Project is required.": [{ projectId: "" }],
      "Pick a post type from the list.": [{ postType: "poem" }, { postType: undefined }],
      "Pick platforms from the list.": [{ socials: ["MySpace"] }, { socials: "Instagram" }],
      "Pick a status from the list.": [{ status: "Posted" }],
      "To be posted on requires both date and time.": [
        { toBePostedOn: null }, { toBePostedOn: { date: "2026-12-23", time: "" } }, { toBePostedOn: { date: "2026-12-23", time: "13:00 PM" } },
      ],
      "Posted on requires both date and time, or leave both empty.": [{ posted: { date: "2026-12-23" } }],
      "Enter a valid web address.": [
        { postLinks: { instagram: " javascript:alert(1)" } }, { postLinks: { instagram: 1 } }, { postLinks: ["a"] },
        { referenceLink: "data:text/html,x" },
      ],
    };
    for (const [text, values] of Object.entries(wrong)) {
      for (const value of values) {
        const answer = await create({ ...FORM, ...value });
        expect(answer.statusCode).toBe(400);
        expect(answer.json().error).toBe(text);
      }
    }
    expect(calls).toHaveLength(0);
  });
});

describe("changing a post", () => {
  const own = { [PROJECTS]: [200, [project(PROJECT, MANAGER, [ASHA])]] };

  test("saves only the base columns, and an edit with a time that is over needs no approval", async () => {
    const calls = fakeSupabase({ ...signedInAs(ASHA, "sm_executive"), ...own, [POSTS]: [200, [ROW]] });
    const body = { ...PAST, script: "New", status: "posted", posted: { date: "2026-12-22", time: "7:30 PM" } };
    expect((await send("PUT", `/posts/${POST}`, { token, body })).json().id).toBe(POST);
    expect(callsTo(calls, REQUESTS)).toEqual([]);
    const [update] = writes(calls);
    expect(update.method).toBe("PATCH");
    expect(update.body).not.toHaveProperty("script");
    expect(update.body).toMatchObject({ status: "posted", posted_date: "2026-12-22", posted_time: "7:30 PM" });
  });

  test("clears the posted date for any status but posted", async () => {
    const calls = fakeSupabase({ ...signedInAs(ADMIN, "admin"), ...own, [POSTS]: [200, [ROW]] });
    const body = { ...FORM, status: "scheduled", posted: { date: "2026-12-22", time: "7:30 PM" } };
    await send("PUT", `/posts/${POST}`, { token, body });
    expect(writes(calls)[0].body).toMatchObject({ posted_date: null, posted_time: null });
  });

  test("posted gets the date and time in India now, any other status clears both", async () => {
    vi.setSystemTime(new Date("2026-12-22T18:35:00Z")); // 00:05 on the 23rd in India
    const calls = fakeSupabase({ [POSTS]: [200, [ROW]] });
    for (const status of ["posted", "approved"]) await send("PUT", `/posts/${POST}/status`, { token, body: { status } });
    expect(calls.map((call) => call.body)).toEqual([
      { status: "posted", posted_date: "2026-12-23", posted_time: "12:05 AM" },
      { status: "approved", posted_date: null, posted_time: null },
    ]);
    expect((await send("PUT", `/posts/${POST}/status`, { token, body: { status: "all" } })).statusCode).toBe(400);
  });
});

describe("changing the status of several posts", () => {
  const change = (body) => send("PUT", "/posts/status", { token, body });

  test("changes them together, and leaves out those that already have the status", async () => {
    const calls = fakeSupabase({ [POSTS]: [200, [{ id: POST }]] });
    expect((await change({ ids: [POST, ITEM], status: "posted" })).json()).toEqual({ changed: 1 });
    expect(calls).toHaveLength(1);
    expect(params(calls[0]).get("id")).toBe(`in.(${POST},${ITEM})`);
    expect(params(calls[0]).get("status")).toBe("neq.posted");
    expect(calls[0].body).toEqual({ status: "posted", posted_date: "2026-12-22", posted_time: "11:50 PM" });
  });

  test("many posts go in groups of 200", async () => {
    const calls = fakeSupabase({ [POSTS]: [200, [{ id: POST }]] });
    expect((await change({ ids: Array(450).fill(POST), status: "approved" })).json()).toEqual({ changed: 3 });
    expect(calls).toHaveLength(3);
  });

  test("nothing changed is not a success, and wrong values are refused", async () => {
    const calls = fakeSupabase({ [POSTS]: [200, []] });
    expect((await change({ ids: [POST], status: "posted" })).statusCode).toBe(404);
    for (const body of [{ ids: [], status: "posted" }, { ids: ["1"], status: "posted" }, { ids: [POST], status: "all" }]) {
      expect((await change(body)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(1);
  });
});

test("a post that is missing or not allowed is a 404, and so is a broken id", async () => {
  fakeSupabase({ ...signedInAs(ADMIN, "admin"), [PROJECTS]: [200, [project(PROJECT, MANAGER)]], [POSTS]: [200, []] });
  for (const [method, address, body] of [
    ["GET", POST], ["PUT", POST, FORM], ["PUT", `${POST}/status`, { status: "posted" }], ["DELETE", POST],
  ]) {
    const answer = await send(method, `/posts/${address}`, { token, body });
    expect(answer.statusCode).toBe(404);
    expect(answer.json()).toEqual({ error: "Post not found." });
  }
  expect((await send("GET", "/posts/abc", { token })).statusCode).toBe(404);
});

test("posts need a login", async () => {
  fakeSupabase();
  expect((await send("GET", "/posts")).statusCode).toBe(401);
  expect((await send("POST", "/posts", { body: FORM })).statusCode).toBe(401);
});
