import { describe, expect, test } from "vitest";

import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const MEMBER_ID = "33333333-3333-4333-8333-333333333333";
const makeId = (number) => `11111111-1111-4111-8111-${String(number).padStart(12, "0")}`;
const LEADS = "/rest/v1/dc_leads";
const AUDIT = "/rest/v1/dc_audit_log";
const HISTORY = "/rest/v1/dc_lead_stage_history";
const memberIs = (role) => ({ "/rest/v1/dc_profiles": [200, { team_members: memberWith(MEMBER_ID, role) }] });
const isWrite = (call) => call.method !== "GET";

const makeRow = (number, changes = {}) => ({
  row_number: number,
  name: `Lead ${number}`,
  company: null,
  email: null,
  phone: "+919876543210",
  city: "Pune",
  source: "website",
  campaign: null,
  industry: null,
  service_interest: [],
  ...changes,
});
const importRows = (rows) => send("POST", "/leads/import", { token, body: { rows } });

describe("importing leads", () => {
  test("adds new leads together, without an owner", async () => {
    const calls = fakeSupabase({ ...memberIs("Sales Manager"), [LEADS]: [201, null] });
    const rows = [makeRow(2, { owner_id: MEMBER_ID, stage: "won" }), makeRow(3)];
    expect((await importRows(rows)).json()).toEqual({ created: 2, updated: 0, failed: [] });

    const writes = calls.filter(isWrite);
    expect(writes).toHaveLength(1);
    expect(writes[0].body[0]).toMatchObject({ name: "Lead 2", stage: "new", phone_e164: "+919876543210" });
    expect(writes[0].body[0]).not.toHaveProperty("owner_id");
  });

  test("when the database refuses a group, only the bad rows are reported, without its raw text", async () => {
    fakeSupabase(memberIs("Admin"));
    const fakeFetch = globalThis.fetch;
    const refusal = { code: "23514", message: "violates check constraint leads_x", details: null };
    globalThis.fetch = (input, options) => {
      if (!String(input).includes(LEADS)) return fakeFetch(input, options);
      const isBad = options.body.includes("Lead 3");
      return Promise.resolve(Response.json(isBad ? refusal : null, { status: isBad ? 400 : 201 }));
    };
    expect((await importRows([makeRow(2), makeRow(3), makeRow(4)])).json()).toEqual({
      created: 2,
      updated: 0,
      failed: [{ row_number: 3, error: "Some details are missing or not valid." }],
    });
  });

  test("never sends a group twice when it may already be saved", async () => {
    const calls = fakeSupabase({ ...memberIs("Admin"), [LEADS]: [503, { message: "upstream" }] });
    const answer = (await importRows([makeRow(2), makeRow(3)])).json();
    expect(answer.created).toBe(0);
    expect(answer.failed.map((row) => row.row_number)).toEqual([2, 3]);
    expect(answer.failed[0].error).toMatch(/may not be saved/);
    expect(calls.filter(isWrite)).toHaveLength(1);
  });

  test("fills a lead that is there with only the values of the file", async () => {
    const calls = fakeSupabase({ ...memberIs("Admin"), [LEADS]: [200, [{ id: makeId(1) }]] });
    const row = makeRow(2, { lead_id: makeId(1), phone: null, email: "A@b.in", source: null });
    expect((await importRows([row])).json()).toEqual({ created: 0, updated: 1, failed: [] });
    const [update] = calls.filter(isWrite);
    expect(update.method).toBe("PATCH");
    expect(update.body).toEqual({ name: "Lead 2", email: "a@b.in", city: "Pune" });
  });

  test("two rows for the same lead stay in order, and a lead that is gone is reported", async () => {
    const calls = fakeSupabase({ ...memberIs("Admin"), [`PATCH ${LEADS}?id=eq.${makeId(2)}`]: [200, []], [LEADS]: [200, [{}]] });
    const rows = [
      makeRow(2, { lead_id: makeId(1) }),
      makeRow(3, { lead_id: makeId(2) }),
      makeRow(4, { lead_id: makeId(1) }),
    ];
    const answer = (await importRows(rows)).json();
    expect(answer.updated).toBe(2);
    expect(answer.failed).toEqual([{ row_number: 3, error: "This lead is not there any more." }]);
    const names = calls.filter((call) => call.path.includes(makeId(1))).map((call) => call.body.name);
    expect(names).toEqual(["Lead 2", "Lead 4"]);
  });

  test("checks every row again", async () => {
    const calls = fakeSupabase({ ...memberIs("Admin"), [LEADS]: [201, null] });
    const rows = [
      makeRow(2, { name: " ", phone: "12" }),
      makeRow(3, { phone: null }),
      makeRow(4, { email: "a@b" }),
      makeRow(5, { lead_id: "x" }),
    ];
    expect((await importRows(rows)).json().failed).toEqual([
      { row_number: 2, error: "Name is required; Invalid phone number" },
      { row_number: 3, error: "Phone or email is required" },
      { row_number: 4, error: "Invalid email" },
      { row_number: 5, error: "Invalid lead" },
    ]);
    expect(calls.filter(isWrite)).toHaveLength(0);
  });

  test("takes at most 200 rows, only from admins and sales managers", async () => {
    const tooMany = Array.from({ length: 201 }, (_, index) => makeRow(index + 2));
    for (const rows of [[], tooMany, "all", [{}]]) expect((await importRows(rows)).statusCode).toBe(400);

    for (const role of ["Sales Executive", "Manager"]) {
      const calls = fakeSupabase(memberIs(role));
      expect((await importRows([makeRow(2)])).statusCode).toBe(403);
      expect(calls.filter(isWrite)).toHaveLength(0);
    }
  });
});

describe("the audit log", () => {
  const COUNTS = { file_name: "meta.csv", created: 3, updated: 1, skipped: 2, failed: 0 };
  const saveLog = (body) => send("POST", "/leads/import/log", { token, body });

  test("gets one row for a finished import, with the member from the login", async () => {
    const calls = fakeSupabase({ ...memberIs("Admin"), [AUDIT]: [201, null] });
    expect((await saveLog({ ...COUNTS, actor_id: "someone else" })).statusCode).toBe(201);
    expect(calls.at(-1).body).toEqual({
      entity_type: "lead_import",
      field: "import",
      new_value: "meta.csv: 3 created, 1 updated, 2 skipped, 0 failed",
      actor_id: MEMBER_ID,
    });
  });

  test("refuses wrong numbers and other roles", async () => {
    expect((await saveLog({ ...COUNTS, created: "3" })).statusCode).toBe(400);
    fakeSupabase(memberIs("Sales Executive"));
    expect((await saveLog(COUNTS)).statusCode).toBe(403);
  });
});

describe("exporting leads", () => {
  const exportLeads = (ids) => send("POST", "/leads/exports", { token, body: { ids } });

  test("gives the stage dates in groups, and writes one row in the audit log", async () => {
    const row = { lead_id: makeId(1), to_stage: "won", changed_at: "2026-12-01T00:00:00Z" };
    const calls = fakeSupabase({ ...memberIs("Sales Manager"), [HISTORY]: [200, [row]], [AUDIT]: [201, null] });
    const ids = Array.from({ length: 201 }, (_, index) => makeId(index));
    expect((await exportLeads(ids)).json()).toEqual([row, row]);
    expect(calls.at(-1).body).toEqual({
      entity_type: "lead_export",
      field: "export",
      new_value: "201 leads",
      actor_id: MEMBER_ID,
    });
  });

  test("only for admins and sales managers, and only with leads", async () => {
    expect((await exportLeads([])).statusCode).toBe(400);
    expect((await exportLeads(["all"])).statusCode).toBe(400);
    const calls = fakeSupabase(memberIs("Sales Executive"));
    expect((await exportLeads([makeId(1)])).statusCode).toBe(403);
    expect(calls.every((call) => call.path.startsWith("/rest/v1/dc_profiles"))).toBe(true);
  });
});
