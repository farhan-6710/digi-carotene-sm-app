import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [PLAN, OTHER_PLAN, CLIENT, MANAGER, INCHARGE, ASHA, ADMIN, BOSS] = [
  "e1", "e2", "c1", "a1", "a3", "a2", "a9", "a8",
].map(id);

const PLANS = "/rest/v1/dc_production_plans";
const TEAM = "/rest/v1/dc_production_plan_team_members";
const ADMINS = "/rest/v1/rpc/dc_fetch_admins";

const FORM = {
  client_id: CLIENT,
  plan_name: " July shoot ",
  plan_description: "",
  shoot_date: "2026-07-10",
  reels_count: 4,
  images_count: 0,
  carousels_count: 2,
  manager_id: MANAGER,
  shoot_incharge_id: INCHARGE,
};

const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callsTo = (calls, path) => calls.filter((call) => call.path.startsWith(path));
const writes = (calls) => calls.filter((call) => call.method !== "GET" && !call.path.startsWith(ADMINS));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("reading plans", () => {
  test("the list is latest shoot first, and can be of one client", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, [{ id: PLAN }]] });
    expect((await send("GET", "/production-plans", { token })).json()).toEqual([{ id: PLAN }]);
    await send("GET", `/production-plans?client_id=${CLIENT}`, { token });

    const [all, ofClient] = callsTo(calls, PLANS).map(params);
    expect(all.get("order")).toBe("shoot_date.desc,id.asc");
    expect(all.has("client_id")).toBe(false);
    expect(ofClient.get("client_id")).toBe(`eq.${CLIENT}`);
  });

  test("the list has the approvals of the contents, but not their texts", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, []] });
    await send("GET", "/production-plans", { token });
    const columns = params(callsTo(calls, PLANS)[0]).get("select");
    expect(columns).toContain("client_approval");
    expect(columns).not.toContain("context_description");
  });

  test("a broken client id is refused", async () => {
    fakeSupabase();
    expect((await send("GET", "/production-plans?client_id=x", { token })).statusCode).toBe(400);
  });

  test("one plan comes with its contents, in their order", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, [{ id: PLAN, contents: [] }]] });
    expect((await send("GET", `/production-plans/${PLAN}`, { token })).json()).toEqual({ id: PLAN, contents: [] });
    expect(params(callsTo(calls, PLANS)[0]).get("contents.order")).toBe("sort_order.asc,created_at.asc");
  });

  test("a plan that is gone or not theirs is a 404", async () => {
    fakeSupabase({ [PLANS]: [200, []] });
    const res = await send("GET", `/production-plans/${PLAN}`, { token });
    expect([res.statusCode, res.json().error]).toEqual([404, "Production plan not found."]);
  });
});

describe("saving a plan", () => {
  test("saves the cleaned values", async () => {
    const calls = fakeSupabase({ [`POST ${PLANS}`]: [201, { id: PLAN }], [ADMINS]: [200, []], [TEAM]: [200, []] });
    const res = await send("POST", "/production-plans", { token, body: { ...FORM, share_token: "x" } });
    expect([res.statusCode, res.json()]).toEqual([201, { id: PLAN }]);
    expect(writes(calls)[0].body).toEqual({ ...FORM, plan_name: "July shoot", plan_description: null });
  });

  test("says what is missing or wrong, and saves nothing", async () => {
    for (const [change, message] of [
      [{ client_id: "" }, "Please select a client."],
      [{ client_id: "x" }, "Pick a client from the list."],
      [{ plan_name: " " }, "Plan name is required."],
      [{ shoot_date: "" }, "Please select a shoot date."],
      [{ shoot_date: "10 July" }, "Enter a valid shoot date."],
      [{ manager_id: "" }, "Please select a manager."],
      [{ shoot_incharge_id: "" }, "Please select a shoot incharge."],
      [{ reels_count: -1 }, "Reels count must be a non-negative number."],
      [{ images_count: null }, "Images count must be a non-negative number."],
      [{ carousels_count: "2" }, "Carousels count must be a non-negative number."],
    ]) {
      const calls = fakeSupabase();
      const res = await send("PUT", `/production-plans/${PLAN}`, { token, body: { ...FORM, ...change } });
      expect([res.statusCode, res.json().error]).toEqual([400, message]);
      expect(calls).toEqual([]);
    }
  });

  test("puts every admin on the team, brings back one who left, and ends the seat of one with another role", async () => {
    const calls = fakeSupabase({
      [`PATCH ${PLANS}`]: [200, [{ id: PLAN }]],
      [ADMINS]: [200, [{ id: ADMIN }, { id: BOSS }, { id: MANAGER }]],
      [`GET ${TEAM}`]: [
        200,
        [
          { id: "seat-boss", member_id: BOSS, ended_at: "2026-01-01" },
          { id: "seat-manager", member_id: MANAGER, ended_at: null },
        ],
      ],
      [TEAM]: [200, []],
    });
    expect((await send("PUT", `/production-plans/${PLAN}`, { token, body: FORM })).statusCode).toBe(200);

    const [insert, reopen, end] = writes(callsTo(calls, TEAM));
    expect(insert.body).toEqual({ production_plan_id: PLAN, member_id: ADMIN });
    expect([params(reopen).get("id"), reopen.body.ended_at]).toEqual(["eq.seat-boss", null]);
    expect([params(end).get("id"), end.body.ended_at]).toEqual(["eq.seat-manager", expect.any(String)]);
  });

  test("changes nobody when the admins are already right", async () => {
    const calls = fakeSupabase({
      [`PATCH ${PLANS}`]: [200, [{ id: PLAN }]],
      [ADMINS]: [200, [{ id: ADMIN }, { id: MANAGER }]],
      [TEAM]: [200, [{ id: "seat", member_id: ADMIN, ended_at: null }]],
    });
    await send("PUT", `/production-plans/${PLAN}`, { token, body: FORM });
    expect(writes(callsTo(calls, TEAM))).toEqual([]);
  });

  test("a plan that is gone or not theirs is a 404, and its team stays", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, []] });
    expect((await send("PUT", `/production-plans/${PLAN}`, { token, body: FORM })).statusCode).toBe(404);
    expect(callsTo(calls, TEAM)).toEqual([]);
  });
});

describe("deleting plans", () => {
  const deleteSeveral = (ids) => send("DELETE", "/production-plans", { token, body: { ids } });

  test("deletes one", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, [{ id: PLAN }]] });
    expect((await send("DELETE", `/production-plans/${PLAN}`, { token })).statusCode).toBe(200);
    expect(calls.map((call) => params(call).get("id"))).toEqual([`eq.${PLAN}`]);
  });

  test("deletes several in one query, each only once", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, [{ id: PLAN }, { id: OTHER_PLAN }]] });
    expect((await deleteSeveral([PLAN, OTHER_PLAN, PLAN])).statusCode).toBe(200);
    expect(calls.map((call) => params(call).get("id"))).toEqual([`in.(${PLAN},${OTHER_PLAN})`]);
  });

  test("more than 200 go in groups", async () => {
    const ids = Array.from({ length: 201 }, (_, index) => `6f1c1d5e-0000-4000-8000-${String(index).padStart(12, "0")}`);
    const calls = fakeSupabase({ get [PLANS]() { return [200, ids.slice(0, calls.length === 1 ? 200 : 1).map((id) => ({ id }))]; } });
    expect((await deleteSeveral(ids)).statusCode).toBe(200);
    expect(calls).toHaveLength(2);
  });

  test("when only some were deleted, the answer says so and is no success", async () => {
    fakeSupabase({ [PLANS]: [200, [{ id: PLAN }]] });
    const answer = await deleteSeveral([PLAN, OTHER_PLAN]);
    expect([answer.statusCode, answer.json().error]).toEqual([404, expect.stringContaining("Some plans were not deleted")]);
  });

  test("nothing deleted is a 404", async () => {
    fakeSupabase({ [PLANS]: [200, []] });
    expect((await send("DELETE", `/production-plans/${PLAN}`, { token })).statusCode).toBe(404);
  });

  test("needs a list of ids", async () => {
    for (const ids of [undefined, [], ["x"], PLAN]) {
      const calls = fakeSupabase();
      expect((await send("DELETE", "/production-plans", { token, body: { ids } })).statusCode).toBe(400);
      expect(calls).toEqual([]);
    }
  });
});

describe("team members on a plan", () => {
  const body = { production_plan_id: PLAN, member_id: ASHA };
  const plan = (team = []) => ({ manager_id: MANAGER, shoot_incharge_id: INCHARGE, team });

  test("assigns a member", async () => {
    const calls = fakeSupabase({ [PLANS]: [200, [plan()]], [TEAM]: [201, { id: "seat" }] });
    expect((await send("POST", "/production-plans/assignments", { token, body })).statusCode).toBe(201);
    expect(writes(calls)[0].body).toEqual(body);
    expect(params(callsTo(calls, PLANS)[0]).get("team.ended_at")).toBe("is.null");
  });

  test("not someone who already has a role or a place on it", async () => {
    for (const [member_id, team, message] of [
      [MANAGER, [], "This member is already the plan manager."],
      [INCHARGE, [], "This member is already the shoot incharge."],
      [ASHA, [{ member_id: ASHA }], "This team member is already actively assigned to this plan."],
    ]) {
      const calls = fakeSupabase({ [PLANS]: [200, [plan(team)]] });
      const res = await send("POST", "/production-plans/assignments", { token, body: { ...body, member_id } });
      expect([res.statusCode, res.json().error]).toEqual([409, message]);
      expect(writes(calls)).toEqual([]);
    }
  });

  test("ends only an active assignment", async () => {
    const calls = fakeSupabase({ [TEAM]: [200, []] });
    expect((await send("DELETE", `/production-plans/assignments/${PLAN}`, { token })).statusCode).toBe(404);
    expect(params(calls[0]).get("ended_at")).toBe("is.null");
  });

  test("a member's plans: those they work on, manage and shoot", async () => {
    fakeSupabase({
      [TEAM]: [200, [{ id: "seat" }]],
      [`${PLANS}?select=id%2Cplan_name%2Cclient_id%2Cclients%3Adc_clients%28id%2Cclient_name%29&manager_id`]: [200, [{ id: PLAN }]],
      [PLANS]: [200, [{ id: OTHER_PLAN }]],
    });
    expect((await send("GET", `/team-members/${ASHA}/production-plans`, { token })).json()).toEqual({
      planAssignments: [{ id: "seat" }],
      roleAssignedPlans: [
        { id: PLAN, role: "manager" },
        { id: OTHER_PLAN, role: "shoot_incharge" },
      ],
    });
  });
});
