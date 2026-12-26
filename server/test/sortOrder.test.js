import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const [A, B, C, OWNER] = ["a", "b", "c", "d"].map((letter) => `6f1c1d5e-0000-4000-8000-0000000000${letter}1`);
const rows = [{ id: A, sort_order: 1 }, { id: B, sort_order: 2 }, { id: C, sort_order: 2 }];

const token = await makeToken();
const writes = (calls) => calls.filter((call) => call.method !== "GET");
const query = (call) => new URL(call.path, "http://x").searchParams;

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

// Every list with an order of its own: its address, its table, what names the list, and how the table finds its rows
describe.each([
  ["/assignment-rules/order", "/rest/v1/dc_assignment_rules", {}, null],
  ["/crm-picklists/order", "/rest/v1/dc_crm_picklists", { type: "city" }, "type=eq.city"],
  ["/production-plans/contents/order", "/rest/v1/dc_production_plan_items", { plan_id: OWNER }, `production_plan_id=eq.${OWNER}`],
  ["/task-checklist-items/order", "/rest/v1/dc_task_checklist_items", { task_id: OWNER }, `task_id=eq.${OWNER}`],
])("%s", (address, table, list, filter) => {
  const save = (body) => send("PUT", address, { token, body: { ...list, ...body } });

  test("saves the new places, only for the rows that moved", async () => {
    const calls = fakeSupabase({ [`GET ${table}`]: [200, rows], [`PATCH ${table}`]: [200, [{ id: A }]] });
    expect((await save({ ids: [A, C, B] })).statusCode).toBe(200);
    if (filter) expect(calls[0].path).toContain(filter);
    const saved = writes(calls).map((call) => [query(call).get("id"), call.body]);
    expect(saved).toEqual([[`eq.${B}`, { sort_order: 3 }]]);
  });

  test("needs every row of the list once", async () => {
    const calls = fakeSupabase({ [`GET ${table}`]: [200, rows] });
    for (const ids of [[], [A, B], [A, B, B], [A, B, C, C]]) expect((await save({ ids })).statusCode).toBe(409);
    for (const ids of [undefined, "a", ["a"]]) expect((await save({ ids })).statusCode).toBe(400);
    expect(writes(calls)).toHaveLength(0);
  });

  test("is an error for someone who may not change the list, and needs a login", async () => {
    fakeSupabase({ [`GET ${table}`]: [200, rows], [`PATCH ${table}`]: [200, []] });
    expect((await save({ ids: [C, B, A] })).statusCode).toBe(404);
    expect((await send("PUT", address, { body: { ...list, ids: [A] } })).statusCode).toBe(401);
  });
});

test("the plan, the task or the type of the list must be known", async () => {
  const calls = fakeSupabase();
  for (const address of ["/crm-picklists/order", "/production-plans/contents/order", "/task-checklist-items/order"]) {
    expect((await send("PUT", address, { token, body: { ids: [A] } })).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});
