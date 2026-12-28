import { beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const RULES = "/rest/v1/dc_assignment_rules";
const ID = "6f1c1d5e-0000-4000-8000-0000000000e1";
const [RAVI, SITA] = ["a1", "a2"].map((end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`);
const RULE = {
  name: " Meta Ads ",
  conditions: { sources: ["meta_ads"], campaign: " diwali ", cities: [], services: [] },
  strategy: "round_robin",
  member_ids: [RAVI, SITA],
  active: true,
};
const SAVED = { ...RULE, name: "Meta Ads", conditions: { ...RULE.conditions, campaign: "diwali" } };

const token = await makeToken();

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("the rules come in the order in which the database checks them", async () => {
  const calls = fakeSupabase({ [RULES]: [200, []] });
  await send("GET", "/assignment-rules", { token });
  expect(new URL(calls[0].path, "http://x").searchParams.get("order")).toBe("sort_order.asc,created_at.asc");
});

test("a new rule is the last one, and saving a rule never writes whose turn it is or its place", async () => {
  const calls = fakeSupabase({ [RULES]: [200, [{ id: ID, sort_order: 4 }]] });
  const body = { ...RULE, id: RAVI, rr_pointer: 0, sort_order: 1 };
  expect((await send("POST", "/assignment-rules", { token, body })).statusCode).toBe(201);
  expect((await send("PUT", `/assignment-rules/${ID}`, { token, body })).statusCode).toBe(200);
  const saved = calls.filter((call) => call.method !== "GET").map((call) => call.body);
  expect(saved).toEqual([{ ...SAVED, sort_order: 5 }, SAVED]);
});

test("the switch changes only whether the rule is on", async () => {
  const calls = fakeSupabase({ [RULES]: [200, [{ id: ID }]] });
  const answer = await send("PUT", `/assignment-rules/${ID}/status`, { token, body: { active: false, name: "x" } });
  expect(answer.statusCode).toBe(200);
  expect(calls[0].body).toEqual({ active: false });
});

test("a rule with values that are not valid is refused before asking the database", async () => {
  const calls = fakeSupabase();
  const problems = [
    ["Rule name is required.", { name: " " }],
    ["Pick the conditions from the lists.", { conditions: undefined }],
    ["Pick the conditions from the lists.", { conditions: { ...RULE.conditions, cities: "pune" } }],
    ["Pick an assignment method from the list.", { strategy: "random" }],
    ["Pick at least one member.", { member_ids: [] }],
    ["Pick at least one member.", { member_ids: ["ravi"] }],
    ["A fixed rule assigns to exactly one member.", { strategy: "fixed" }],
    ["Pick active or not.", { active: "yes" }],
  ];
  for (const [error, values] of problems) {
    const answer = await send("POST", "/assignment-rules", { token, body: { ...RULE, ...values } });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
  }
  expect((await send("PUT", `/assignment-rules/${ID}/status`, { token, body: {} })).statusCode).toBe(400);
  expect(calls).toHaveLength(0);
});

test("a rule that is missing or not allowed is a 404", async () => {
  fakeSupabase({ [RULES]: [200, []] });
  const requests = [
    ["PUT", ID, RULE],
    ["PUT", `${ID}/status`, { active: true }],
    ["DELETE", ID],
    ["DELETE", "abc"],
  ];
  for (const [method, path, body] of requests) {
    expect((await send(method, `/assignment-rules/${path}`, { token, body })).statusCode).toBe(404);
  }
});
