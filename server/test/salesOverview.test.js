import { expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const FROM = "2026-11-30T18:30:00.000Z";
const TO = "2026-12-31T18:29:59.999Z";
const token = await makeToken();
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const callTo = (calls, table) => calls.find((call) => call.path.startsWith(`/rest/v1/${table}?`));

test("gives the leads, the stage changes and what was done", async () => {
  fakeSupabase({
    "/rest/v1/dc_leads": [200, [{ id: "l1" }]],
    "/rest/v1/dc_lead_stage_history": [200, [{ lead_id: "l1", to_stage: "won" }]],
    "/rest/v1/dc_lead_calls": [200, [{ lead_id: "l1", owner_id: "m1", completed_at: FROM }]],
    "/rest/v1/dc_lead_meetings": [200, []],
    "/rest/v1/dc_lead_follow_ups": [200, [{ lead_id: "l1", owner_id: null, completed_at: TO }]],
    "/rest/v1/dc_lead_notes": [200, [{ lead_id: "l1", author_id: "m2", created_at: TO }]],
  });
  expect((await send("GET", "/sales-overview", { token })).json()).toEqual({
    leads: [{ id: "l1" }],
    history: [{ lead_id: "l1", to_stage: "won" }],
    activities: [
      { kind: "call", lead_id: "l1", owner_id: "m1", at: FROM },
      { kind: "follow_up", lead_id: "l1", owner_id: null, at: TO },
      { kind: "note", lead_id: "l1", owner_id: "m2", at: TO },
    ],
  });
});

test("a period limits what was done, but stage changes have no end and leads no limit", async () => {
  const calls = fakeSupabase({ "/rest/v1/": [200, []] });
  await send("GET", `/sales-overview?from=${FROM}&to=${TO}`, { token });
  expect(params(callTo(calls, "dc_leads")).has("created_at")).toBe(false);
  expect(params(callTo(calls, "dc_leads")).get("deleted_at")).toBe("is.null");
  expect(params(callTo(calls, "dc_lead_stage_history")).getAll("changed_at")).toEqual([`gte.${FROM}`]);
  for (const table of ["dc_lead_calls", "dc_lead_meetings", "dc_lead_follow_ups"]) {
    expect(params(callTo(calls, table)).getAll("completed_at")).toEqual(["not.is.null", `gte.${FROM}`, `lte.${TO}`]);
  }
  expect(params(callTo(calls, "dc_lead_notes")).getAll("created_at")).toEqual([`gte.${FROM}`, `lte.${TO}`]);
  for (const call of calls) expect(params(call).get("order")).toBe("id.asc");
});

test("a start without an end goes on until now, and without a period nothing is limited", async () => {
  const calls = fakeSupabase({ "/rest/v1/": [200, []] });
  await send("GET", `/sales-overview?from=${FROM}`, { token });
  expect(params(callTo(calls, "dc_lead_notes")).getAll("created_at")).toEqual([`gte.${FROM}`]);

  const allCalls = fakeSupabase({ "/rest/v1/": [200, []] });
  await send("GET", "/sales-overview", { token });
  expect(params(callTo(allCalls, "dc_lead_stage_history")).has("changed_at")).toBe(false);
  expect(params(callTo(allCalls, "dc_lead_calls")).getAll("completed_at")).toEqual(["not.is.null"]);
});

test("reads past 1,000 leads", async () => {
  const calls = fakeSupabase({ "/rest/v1/dc_leads": [200, []], "/rest/v1/": [200, []] });
  const page = Array.from({ length: 1000 }, (_, index) => ({ id: index }));
  const isFirst = (path) => new URL(path, "http://x").searchParams.get("offset") === "0";
  const fakeFetch = globalThis.fetch;
  globalThis.fetch = (input, options) =>
    String(input).includes("/dc_leads?") && isFirst(String(input)) ? Response.json(page) : fakeFetch(input, options);
  expect((await send("GET", "/sales-overview", { token })).json().leads).toHaveLength(1000);
  expect(params(callTo(calls, "dc_leads")).get("offset")).toBe("1000");
});

test("only exact times are a period", async () => {
  const calls = fakeSupabase();
  for (const query of ["from=2026-12-01", "to=soon", "from=2026-13-01T00:00:00.000Z"]) {
    expect((await send("GET", `/sales-overview?${query}`, { token })).statusCode).toBe(400);
  }
  expect(calls).toHaveLength(0);
});
