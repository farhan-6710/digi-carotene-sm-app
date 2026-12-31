import { beforeEach, describe, expect, test, vi } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [PLAN, ITEM, POST, PROJECT, CLIENT, OTHER_CLIENT, MANAGER] = [
  "e1", "d1", "b1", "f1", "c1", "c2", "a1",
].map(id);

const PLANS = "/rest/v1/dc_production_plans";
const ITEMS = "/rest/v1/dc_production_plan_items";
const POSTS = "/rest/v1/dc_posts";
const PROJECTS = "/rest/v1/dc_sm_projects";
const PROFILES = "/rest/v1/dc_profiles";
const CONTENT = `/production-plans/contents/${ITEM}`;

const APPROVED = { manager_approval: "approved", shoot_incharge_approval: "approved", client_approval: "approved" };
const SAVED = { ...APPROVED, shoot_completed: false, moved_to_post_id: null };

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, path) => calls.filter((call) => call.path.split("?")[0] === path);
const writes = (calls) => calls.filter((call) => call.method !== "GET" && !call.path.includes("/rpc/"));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("creating content", () => {
  test("saves the cleaned values at the end of the plan, and never as completed or moved", async () => {
    const calls = fakeSupabase({
      [`GET ${ITEMS}`]: [200, [{ sort_order: 2 }]],
      [ITEMS]: [201, { id: ITEM }],
      [PLANS]: [200, [{ id: PLAN }]],
    });
    const body = { item_name: " Hook ", script: "", socials: [], shoot_completed: true, moved_to_post_id: POST };
    expect((await send("POST", `/production-plans/${PLAN}/contents`, { token, body })).statusCode).toBe(201);
    expect(writes(calls)[0].body).toEqual({
      production_plan_id: PLAN,
      sort_order: 3,
      item_name: "Hook",
      script: null,
      socials: null,
    });
  });

  test("needs a title, and a plan they may see", async () => {
    fakeSupabase({ [PLANS]: [200, []] });
    const address = `/production-plans/${PLAN}/contents`;
    const noTitle = await send("POST", address, { token });
    expect([noTitle.statusCode, noTitle.json().error]).toEqual([400, "Content title is required."]);
    expect((await send("POST", address, { token, body: { item_name: "Hook" } })).statusCode).toBe(404);
  });
});

describe("changing content", () => {
  test("changes only what was sent", async () => {
    const calls = fakeSupabase({ [ITEMS]: [200, [SAVED]] });
    await send("PUT", CONTENT, { token, body: { client_approval: "rejected" } });
    expect(writes(calls)[0].body).toEqual({ client_approval: "rejected" });
  });

  test("refuses values that are not valid", async () => {
    for (const body of [
      { item_name: " " },
      { shoot_date: "tomorrow" },
      { script: 5 },
      { reference_link: "javascript:alert(1)" },
      { post_type: "poem" },
      { socials: ["MySpace"] },
      { client_approval: "maybe" },
      { shoot_completed: "yes" },
    ]) {
      const calls = fakeSupabase();
      expect((await send("PUT", CONTENT, { token, body })).statusCode).toBe(400);
      expect(calls).toEqual([]);
    }
  });

  test("the shoot can be completed only after all three approvals, which may come along", async () => {
    const pending = { ...SAVED, client_approval: "pending" };
    for (const [saved, body, status] of [
      [SAVED, { shoot_completed: true }, 200],
      [pending, { shoot_completed: true }, 400],
      [pending, { shoot_completed: true, client_approval: "approved" }, 200],
      [{ ...pending, shoot_completed: true }, { shoot_completed: true }, 200],
      [{ ...SAVED, shoot_completed: true, moved_to_post_id: POST }, { shoot_completed: false }, 400],
    ]) {
      fakeSupabase({ [ITEMS]: [200, [saved]] });
      expect((await send("PUT", CONTENT, { token, body })).statusCode).toBe(status);
    }
  });

  test("shows the database's own reason when they may not change it", async () => {
    fakeSupabase({
      [`GET ${ITEMS}`]: [200, [SAVED]],
      [ITEMS]: [400, { code: "P0001", message: "Only the client can change the client approval." }],
    });
    const res = await send("PUT", CONTENT, { token, body: { client_approval: "pending" } });
    expect([res.statusCode, res.json().error]).toEqual([400, "Only the client can change the client approval."]);
  });

  test("content that is gone is a 404, also when deleting", async () => {
    fakeSupabase({ [ITEMS]: [200, []] });
    expect((await send("PUT", CONTENT, { token, body: {} })).statusCode).toBe(404);
    expect((await send("DELETE", CONTENT, { token })).statusCode).toBe(404);
  });
});

describe("moving content to Posts", () => {
  const content = {
    id: ITEM,
    item_name: "Hook",
    post_type: "reel",
    socials: ["Instagram"],
    script: "Hello",
    ...SAVED,
    shoot_date: "2026-07-10",
    plan: { client_id: CLIENT },
  };
  const project = { id: PROJECT, client_id: CLIENT };
  const answers = (row = {}, changes = {}) => ({
    [PROFILES]: [200, [{ team_members: memberWith(MANAGER, "Manager") }]],
    [`GET ${ITEMS}`]: [200, [{ ...content, ...row }]],
    "/rest/v1/rpc/dc_my_project_ids": [200, [PROJECT]],
    [PROJECTS]: [200, [project]],
    [`POST ${POSTS}`]: [201, { id: POST }],
    [`PATCH ${ITEMS}`]: [200, [{ id: ITEM }]],
    ...changes,
  });
  const planned_for = { date: "2026-07-19", time: "6:30 PM" };
  const move = (changes) =>
    send("POST", `${CONTENT}/post`, { token, body: { project_id: PROJECT, planned_for, ...changes } });

  test("creates the post on the picked day and time, and marks the content as shot and moved", async () => {
    const calls = fakeSupabase(answers());
    const res = await move();
    expect([res.statusCode, res.json()]).toEqual([201, { post_id: POST }]);

    const [post, mark] = writes(calls);
    expect(post.body).toMatchObject({
      project_id: PROJECT,
      post_title: "Hook",
      post_type: "reel",
      to_be_posted_date: "2026-07-19",
      to_be_posted_time: "6:30 PM",
      shoot_date: "2026-07-10",
      status: "editing",
      source_production_plan_item_id: ITEM,
    });
    expect(mark.body).toEqual({ shoot_completed: true, moved_to_post_id: POST });
    expect(params(mark).get("moved_to_post_id")).toBe("is.null");
  });

  test("not before all three approvals, unless it is already shot, and not twice", async () => {
    for (const [row, status] of [
      [{ client_approval: "pending" }, 400],
      [{ client_approval: "pending", shoot_completed: true }, 201],
      [{ shoot_completed: true, moved_to_post_id: POST }, 409],
    ]) {
      const calls = fakeSupabase(answers(row));
      expect((await move()).statusCode).toBe(status);
      if (status !== 201) expect(writes(calls)).toEqual([]);
    }
  });

  test("not without a day and a time", async () => {
    for (const wrong of [undefined, null, { date: "2026-07-19" }, { time: "6:30 PM" }, { date: "soon", time: "6:30 PM" }]) {
      const calls = fakeSupabase(answers());
      expect((await move({ planned_for: wrong })).statusCode).toBe(400);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("only to a project of the same client that they work on", async () => {
    for (const change of [
      { [PROJECTS]: [200, []] },
      { [PROJECTS]: [200, [{ ...project, client_id: OTHER_CLIENT }]] },
      { "/rest/v1/rpc/dc_my_project_ids": [200, [CLIENT]] },
    ]) {
      const calls = fakeSupabase(answers({}, change));
      const res = await move();
      expect([res.statusCode, res.json().error]).toEqual([
        400,
        "Please select a valid project or create one first.",
      ]);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("only for the team", async () => {
    fakeSupabase(answers({}, { [PROFILES]: [200, [{ team_members: null }]] }));
    expect((await move()).statusCode).toBe(403);
  });

  test("removes the post again when the content can't be marked", async () => {
    for (const [answer, status] of [
      [[200, []], 409],
      [[500, { message: "down" }], 500],
      [[400, { code: "P0001", message: "Only the plan manager or shoot incharge can mark the shoot completed." }], 400],
    ]) {
      const calls = fakeSupabase(answers({}, { [`PATCH ${ITEMS}`]: answer }));
      expect((await move()).statusCode).toBe(status);
      const last = callsTo(calls, POSTS).at(-1);
      expect([last.method, params(last).get("id")]).toEqual(["DELETE", `eq.${POST}`]);
    }
  });
});

describe("the content a post was made from", () => {
  test("comes with the post, by either link, or as null", async () => {
    const post = { id: POST, projects: null, source_production_plan_item_id: null };
    for (const [row, answer, wanted] of [
      [{ ...post, source_production_plan_item_id: ITEM }, [{ id: ITEM }], { id: ITEM }],
      [post, [{ id: ITEM }], { id: ITEM }],
      [post, [], null],
    ]) {
      const team_members = memberWith(MANAGER, "Manager");
      fakeSupabase({ [PROFILES]: [200, [{ team_members }]], [POSTS]: [200, [row]], [ITEMS]: [200, answer] });
      expect((await send("GET", `/posts/${POST}`, { token })).json().plan_content).toEqual(wanted);
    }
  });
});
