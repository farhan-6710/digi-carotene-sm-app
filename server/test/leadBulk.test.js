import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const makeId = (number) => `11111111-1111-4111-8111-${String(number).padStart(12, "0")}`;
const [ONE, TWO] = [makeId(1), makeId(2)];
const LEADS = "/rest/v1/dc_leads";
const BULK = "/rest/v1/rpc/dc_crm_bulk_update_leads";
const MERGE = "/rest/v1/rpc/dc_crm_merge_leads";
const DUPLICATES = "/rest/v1/rpc/dc_crm_find_duplicates";

describe("many leads at once", () => {
  const change = (body) => send("PUT", "/leads/bulk", { token, body });

  test("is one call to the database, which also writes the audit log", async () => {
    const calls = fakeSupabase({ [BULK]: [200, 1] });
    expect((await change({ ids: [ONE, TWO, TWO], action: "tag", value: "diwali" })).json()).toEqual({ changed: 1 });
    expect(calls).toHaveLength(1);
    expect(calls[0].body).toEqual({ p_ids: [ONE, TWO], p_action: "tag", p_value: "diwali", p_lost_reason: null });
  });

  test("fills the missing deal values first, then moves the leads", async () => {
    const calls = fakeSupabase({ [LEADS]: [200, null], [BULK]: [200, 450] });
    const ids = Array.from({ length: 450 }, (_, index) => makeId(index));
    const body = { ids, action: "stage", value: "won", expected_value_monthly: 25000, deal_type: "retainer" };
    expect((await change(body)).json()).toEqual({ changed: 450 });

    // 450 ids are three groups of at most 200
    expect(calls.map((call) => call.path.split("?")[0])).toEqual([LEADS, LEADS, LEADS, BULK]);
    expect(calls[0].body).toEqual({ expected_value_monthly: 25000, deal_type: "retainer" });
    expect(new URL(calls[0].path, "http://x").searchParams.get("expected_value_monthly")).toBe("is.null");
  });

  test("moves nothing when filling the values fails", async () => {
    const calls = fakeSupabase({ [LEADS]: [400, { code: "22003", message: "overflow", details: null }] });
    const body = { ids: [ONE], action: "stage", value: "won", expected_value_monthly: 1e15, deal_type: "retainer" };
    expect((await change(body)).statusCode).toBe(400);
    expect(calls).toHaveLength(1);
  });

  test("passes on that only admins may delete", async () => {
    const error = "Only admins can delete or restore leads.";
    fakeSupabase({ [BULK]: [400, { code: "P0001", message: error, details: null }] });
    const answer = await change({ ids: [ONE], action: "delete" });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
  });

  test.each([
    [{ ids: [] }, "Select at least one lead."],
    [{ ids: ["all"] }, "Select at least one lead."],
    [{ action: "archive" }, "Pick an action from the list."],
    [{ action: "stage", value: "hot" }, "Pick a stage from the list."],
    [{ action: "stage", value: "lost" }, "Lost reason is required."],
    [{ action: "owner", value: "me" }, "Pick an owner from the list."],
    [{ action: "tag", value: " " }, "Type a tag first."],
    [{ action: "stage", value: "won", expected_value_monthly: -1 }, "Deal value must be a positive number."],
  ])("refuses %o", async (body, error) => {
    const calls = fakeSupabase();
    const answer = await change({ ids: [ONE], action: "tag", value: "diwali", ...body });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
    expect(calls).toHaveLength(0);
  });
});

describe("duplicates", () => {
  const find = (body) => send("POST", "/leads/duplicates", { token, body });

  test("looks for the phone number and the email, but not for the lead itself", async () => {
    const calls = fakeSupabase({ [DUPLICATES]: [200, [{ kind: "lead", id: TWO }]] });
    const body = { phone: "98765 43210", phone_country: "IN", email: " A@B.in ", exclude_lead_id: ONE };
    expect((await find(body)).json()).toEqual([{ kind: "lead", id: TWO }]);
    expect(calls[0].body).toEqual({ p_phone_e164: "+919876543210", p_email: "a@b.in", p_exclude_lead_id: ONE });
  });

  test("half-typed contact details find nothing", async () => {
    const calls = fakeSupabase();
    expect((await find({ phone: "987", email: "a@b" })).json()).toEqual([]);
    expect(calls).toHaveLength(0);
  });
});

describe("merging", () => {
  const merge = (body) => send("POST", "/leads/merge", { token, body });

  test("sends only the fields that the database knows, with the phone as we compare it", async () => {
    const calls = fakeSupabase({ [MERGE]: [200, null] });
    const fields = { name: "Priya", phone: "+91 98765 43210", email: "", stage: "won", owner_id: ONE };
    expect((await merge({ survivor_id: ONE, other_id: TWO, fields })).statusCode).toBe(200);
    expect(calls[0].body).toEqual({
      p_survivor_id: ONE,
      p_other_id: TWO,
      p_fields: {
        name: "Priya",
        company: null,
        phone: "+91 98765 43210",
        phone_e164: "+919876543210",
        email: null,
        website: null,
        source: null,
        city: null,
        industry: null,
      },
    });
  });

  test("needs two leads, and passes on who may merge", async () => {
    expect((await merge({ survivor_id: ONE })).statusCode).toBe(400);
    const error = "Only admins and sales managers can merge leads.";
    fakeSupabase({ [MERGE]: [400, { code: "P0001", message: error, details: null }] });
    expect((await merge({ survivor_id: ONE, other_id: TWO, fields: {} })).json()).toEqual({ error });
  });
});
