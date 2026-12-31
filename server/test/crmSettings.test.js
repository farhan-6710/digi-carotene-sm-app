import { beforeEach, describe, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, ORGANISATION_ID, send } from "./testApp";

const SETTINGS = "/rest/v1/dc_crm_settings";
const PICKLISTS = "/rest/v1/dc_crm_picklists";
const OWNER = "6f1c1d5e-0000-4000-8000-0000000000a1";
const KEYS = "new attempting contacted nurture qualified meeting proposal_sent negotiation won lost junk".split(" ");
const STAGES = KEYS.map((key) => ({ key, label: ` ${key} `, visible: true, probability: 50 }));
const SAVED = { stage_config: [], fallback_owner_id: OWNER, cold_after_days: 14 };

const token = await makeToken();
const save = (body) => send("PUT", "/crm-settings", { token, body });
const withStage = (index, values) => STAGES.map((stage, i) => (i === index ? { ...stage, ...values } : stage));

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

describe("reading the CRM settings", () => {
  test("gives the settings with every picklist value, also above 1,000", async () => {
    const calls = fakeSupabase({
      [SETTINGS]: [200, [SAVED]],
      [`${PICKLISTS}?select=id%2Ctype%2Ckey%2Clabel%2Csort_order%2Cactive%2Ccategory&order=sort_order.asc%2Cid.asc&offset=0`]: [
        200,
        Array(1000).fill({ key: "a" }),
      ],
      [PICKLISTS]: [200, [{ key: "b" }]],
    });
    const answer = (await send("GET", "/crm-settings", { token })).json();
    expect(answer.settings).toEqual(SAVED);
    expect(answer.picklists).toHaveLength(1001);
    expect(calls).toHaveLength(3);
  });

  test("says that the settings are missing with null, so nobody edits default values", async () => {
    fakeSupabase({ [SETTINGS]: [200, []], [PICKLISTS]: [200, []] });
    expect((await send("GET", "/crm-settings", { token })).json()).toEqual({ settings: null, picklists: [] });
  });
});

describe("saving the CRM settings", () => {
  test("writes only the part that was sent, and never an unknown column", async () => {
    const parts = [
      [{ fallback_owner_id: OWNER, id: false }, { fallback_owner_id: OWNER }],
      [{ is_form_on: true, form_token: "abc" }, { is_form_on: true }],
      [
        { follow_up_offset_days: 0, cold_after_days: 90, unknown_column: 3 },
        { follow_up_offset_days: 0, cold_after_days: 90 },
      ],
      [{ stage_config: withStage(0, { extra: 1 }) }, { stage_config: STAGES.map((s) => ({ ...s, label: s.key })) }],
    ];
    for (const [body, saved] of parts) {
      const calls = fakeSupabase({ [SETTINGS]: [200, [SAVED]] });
      const answer = await save(body);
      expect(answer.json()).toEqual(SAVED);
      expect(calls[0].body).toEqual(saved);
      expect(calls[0].path).toContain(`organisation_id=eq.${ORGANISATION_ID}`);
    }
  });

  test("refuses values that are not valid before asking the database", async () => {
    const calls = fakeSupabase();
    const incomplete = "The list of stages is not complete. Reload the page and try again.";
    const probability = "Win chance must be a whole number from 0 to 100.";
    const problems = [
      [incomplete, { stage_config: "new" }],
      [incomplete, { stage_config: STAGES.slice(1) }],
      [incomplete, { stage_config: withStage(1, { key: "new" }) }],
      [incomplete, { stage_config: withStage(1, { key: "mine" }) }],
      [incomplete, { stage_config: [null, ...STAGES.slice(1)] }],
      ["Every stage needs a label.", { stage_config: withStage(2, { label: " " }) }],
      [probability, { stage_config: withStage(2, { probability: 101 }) }],
      [probability, { stage_config: withStage(2, { probability: 1.5 }) }],
      ["Pick for every stage if it shows on the Leads board.", { stage_config: withStage(2, { visible: "yes" }) }],
      ["Next follow-up must be 0–30 days.", { follow_up_offset_days: 31 }],
      ["Next follow-up must be 0–30 days.", { follow_up_offset_days: null }],
      ["Cold after must be 1–90 days.", { cold_after_days: 2.5 }],
      ["Switch the form on or off.", { is_form_on: "yes" }],
      ["Pick a fallback owner from the list.", { fallback_owner_id: null }],
    ];
    for (const [error, body] of problems) {
      const answer = await save(body);
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error });
    }
    expect(calls).toHaveLength(0);
  });

  test("is an error for someone who may not change them, because no row changes", async () => {
    fakeSupabase({ [SETTINGS]: [200, []] });
    const answer = await save({ cold_after_days: 20 });
    expect(answer.statusCode).toBe(404);
    expect(answer.json()).toEqual({ error: "You don't have permission to change the CRM settings." });
  });
});

test("the CRM settings need a login", async () => {
  fakeSupabase();
  const addresses = ["/crm-settings", "/assignment-rules", "/crm-preferences", "/audit-log", "/sales-report"];
  for (const address of [...addresses, "/leads/counts", "/leads/overdue-follow-ups/count"]) {
    expect((await send("GET", address)).statusCode).toBe(401);
  }
  expect((await send("PUT", "/crm-picklists/order")).statusCode).toBe(401);
});
