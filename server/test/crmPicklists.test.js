import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const PICKLISTS = "/rest/v1/dc_crm_picklists";
const [A, B, C] = ["a", "b", "c"].map((letter) => `6f1c1d5e-0000-4000-8000-0000000000${letter}1`);

const token = await makeToken();
const add = (body) => send("POST", "/crm-picklists", { token, body });
const update = (body) => send("PUT", `/crm-picklists/${A}`, { token, body });
const saveOrder = (body) => send("PUT", "/crm-picklists/order", { token, body });
const writes = (calls) => calls.filter((call) => call.method !== "GET");

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("adding a value", () => {
  test("makes the key from the label, puts it last and gives it the first category", async () => {
    const items = [{ key: "event", sort_order: 7 }, { key: "other", sort_order: 3 }];
    for (const [type, category] of [["source", "inbound"], ["lost_reason", "both"], ["city", null]]) {
      const calls = fakeSupabase({ [`GET ${PICKLISTS}`]: [200, items], [`POST ${PICKLISTS}`]: [201, null] });
      expect((await add({ type, label: " Trade Fair! ", key: "mine" })).statusCode).toBe(201);
      expect(writes(calls)[0].body).toEqual({ type, key: "trade_fair", label: "Trade Fair!", sort_order: 8, category });
    }
  });

  test("starts an empty list at 1", async () => {
    const calls = fakeSupabase({ [`GET ${PICKLISTS}`]: [200, []], [`POST ${PICKLISTS}`]: [201, null] });
    await add({ type: "city", label: "Pune" });
    expect(writes(calls)[0].body.sort_order).toBe(1);
  });

  test("refuses a value that exists, also when it is switched off", async () => {
    const calls = fakeSupabase({ [PICKLISTS]: [200, [{ key: "pune", sort_order: 1 }]] });
    const answer = await add({ type: "city", label: "PUNE" });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().error).toBe("That value already exists — reactivate or rename it instead.");
    expect(writes(calls)).toHaveLength(0);
  });

  test("says that it exists when two people add it at the same moment", async () => {
    fakeSupabase({
      [`GET ${PICKLISTS}`]: [200, []],
      [`POST ${PICKLISTS}`]: [409, { code: "23505", message: "duplicate key value", details: "Key (type, key)" }],
    });
    const answer = await add({ type: "city", label: "Pune" });
    expect(answer.statusCode).toBe(409);
    expect(answer.json()).toEqual({ error: "That value already exists." });
  });

  test("needs a known list, and a label with letters or numbers", async () => {
    const calls = fakeSupabase();
    for (const body of [{ type: "city", label: " " }, { type: "city", label: "!?" }, { type: "city" }, { type: "x", label: "a" }]) {
      expect((await add(body)).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });

  test("is refused for someone who is not an admin", async () => {
    fakeSupabase({
      [`GET ${PICKLISTS}`]: [200, []],
      [`POST ${PICKLISTS}`]: [403, { code: "42501", message: "row level security", details: null }],
    });
    expect((await add({ type: "city", label: "Pune" })).statusCode).toBe(403);
  });
});

describe("changing a value", () => {
  test("writes only what was sent, and never the key", async () => {
    for (const [body, saved] of [[{ label: " Pune ", key: "x" }, { label: "Pune" }], [{ active: false }, { active: false }]]) {
      const calls = fakeSupabase({ [PICKLISTS]: [200, [{ id: A }]] });
      expect((await update(body)).statusCode).toBe(200);
      expect(calls).toHaveLength(1);
      expect(calls[0].body).toEqual(saved);
    }
  });

  test("takes only a category of its own list", async () => {
    const calls = fakeSupabase({ [PICKLISTS]: [200, [{ id: A, type: "source" }]] });
    expect((await update({ category: "junk" })).statusCode).toBe(400);
    expect(writes(calls)).toHaveLength(0);
    expect((await update({ category: "referral" })).statusCode).toBe(200);
    expect(writes(calls)[0].body).toEqual({ category: "referral" });
  });

  test("refuses an empty label", async () => {
    const calls = fakeSupabase();
    expect((await update({ label: "  " })).json()).toEqual({ error: "Enter a label." });
    expect(calls).toHaveLength(0);
  });

  test("is a 404 when no row changed", async () => {
    fakeSupabase({ [PICKLISTS]: [200, []] });
    expect((await update({ active: true })).statusCode).toBe(404);
    expect((await update({ category: "inbound" })).statusCode).toBe(404);
  });
});

describe("the order of a list", () => {
  const items = [{ id: A, sort_order: 1 }, { id: B, sort_order: 2 }, { id: C, sort_order: 3 }];

  test("is saved in one request, only for the values that moved", async () => {
    const calls = fakeSupabase({ [`GET ${PICKLISTS}`]: [200, items], [`PATCH ${PICKLISTS}`]: [200, [{ id: A }]] });
    expect((await saveOrder({ type: "city", ids: [A, C, B] })).statusCode).toBe(200);
    const saved = writes(calls).map(({ path, body }) => [new URL(path, "http://x").searchParams.get("id"), body]);
    expect(saved).toEqual([[`eq.${B}`, { sort_order: 3 }], [`eq.${C}`, { sort_order: 2 }]]);
  });

  test("must have every value of the list once", async () => {
    const calls = fakeSupabase({ [`GET ${PICKLISTS}`]: [200, items] });
    for (const ids of [[A, B], [A, B, B], [A, B, C, C]]) {
      expect((await saveOrder({ type: "city", ids })).statusCode).toBe(409);
    }
    expect((await saveOrder({ type: "city", ids: ["a"] })).statusCode).toBe(400);
    expect((await saveOrder({ type: "x", ids: [A] })).statusCode).toBe(400);
    expect(writes(calls)).toHaveLength(0);
  });

  test("is an error for someone who may not change it", async () => {
    fakeSupabase({ [`GET ${PICKLISTS}`]: [200, items], [`PATCH ${PICKLISTS}`]: [200, []] });
    expect((await saveOrder({ type: "city", ids: [B, A, C] })).statusCode).toBe(404);
  });
});
