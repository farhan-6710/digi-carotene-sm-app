import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { emailError, fakeEmail } from "./fakeEmail";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const [ME, ASHA, RAVI, LEAD_ID, OTHER_LEAD] = ["a1", "a2", "a3", "b1", "b2"].map((end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`);
const LEADS = "/rest/v1/dc_leads";
const BULK = "/rest/v1/rpc/dc_crm_bulk_update_leads";
const TEAM = { [ME]: "me@example.com", [ASHA]: "asha@example.com", [RAVI]: "ravi@example.com" };
const LEAD = {
  name: "Asha", phone: "98765 43210", phone_country: "IN", email: "", source: "website", stage: "lost", lost_reason: "budget",
  owner_id: ASHA, service_interest: [], tags: [], expected_value_monthly: null, deal_type: "retainer",
};
const row = (number) => ({ row_number: number, name: `Lead ${number}`, phone: "+919876543210", source: "website", service_interest: [] });

// Supabase with a team, and a lead that Ravi owned before. The signed-in person has this role
function fakeDatabase(answers = {}, role = "Admin") {
  const me = { ...memberWith(ME, role), member_name: "Farhan" };
  const calls = fakeSupabase({
    "/rest/v1/dc_profiles": [200, { team_member: me, team_members: me, client: null }],
    [`GET ${LEADS}`]: [200, [{ id: LEAD_ID, name: "Asha", owner_id: RAVI }]],
    [`POST ${LEADS}`]: [201, { id: LEAD_ID, name: "Asha" }],
    [`PATCH ${LEADS}`]: [200, [{ id: LEAD_ID, name: "Asha" }]],
    [BULK]: [200, 12],
    ...answers,
  });
  // The team list answers only the people who are asked for
  const answer = globalThis.fetch;
  vi.stubGlobal("fetch", async (input, options) => {
    if (!String(input).includes("/dc_team_members")) return answer(input, options);
    const wanted = Object.keys(TEAM).filter((id) => decodeURIComponent(String(input)).includes(id));
    return Response.json(wanted.map((id) => ({ ...memberWith(id, "Sales Executive"), email: TEAM[id] })));
  });
  return calls;
}

// Each test is another user, because the 10 minutes count per user
let token;
beforeEach(async () => {
  token = await makeToken({ userId: randomUUID() });
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const create = (change) => send("POST", "/leads", { token, body: { ...LEAD, ...change } });
const update = (change) => send("PUT", `/leads/${LEAD_ID}`, { token, body: { ...LEAD, ...change } });
const giveTo = (owner_id, leadId = LEAD_ID) => send("PUT", `/leads/${leadId}/owner`, { token, body: { owner_id } });
const giveMany = (value) => send("PUT", "/leads/bulk", { token, body: { ids: [LEAD_ID, OTHER_LEAD], action: "owner", value } });
const importRows = (rows) => send("POST", "/leads/import", { token, body: { rows } });
const addresses = (emails) => emails.map((email) => email.to[0].address);
const waitForEmails = (emails, count) => vi.waitFor(() => expect(emails).toHaveLength(count));
// Long enough for an email that should not be there
const waitABit = () => new Promise((resolve) => setTimeout(resolve, 50));

describe("the new owner of a lead gets an email", () => {
  test.each([
    ["of a new lead", create],
    ["after editing the lead", update],
    ["after picking another owner", () => giveTo(ASHA)],
  ])("%s, with its name and a button that opens it", async (_when, save) => {
    const emails = fakeEmail();
    fakeDatabase();
    expect((await save()).statusCode).toBeLessThan(300);
    await waitForEmails(emails, 1);
    expect(addresses(emails)).toEqual(["asha@example.com"]);
    expect(emails[0].subject).toBe('Farhan gave you the lead "Asha"');
    expect(emails[0].html).toContain(`/team-portal/leads/${LEAD_ID}"`);
  });

  test("of many leads at once: one email with the number, which opens the list", async () => {
    const emails = fakeEmail();
    fakeDatabase();
    expect((await giveMany(ASHA)).json()).toEqual({ changed: 12 });
    await waitForEmails(emails, 1);
    expect(emails[0].subject).toBe("Farhan gave you 12 leads");
    expect(emails[0].html).toContain('/team-portal/leads"');
  });

  test("of the leads of a deleted team member, but not when all of those were in the bin", async () => {
    const remove = () => send("DELETE", `/team-members/${RAVI}?force=true`, { token });
    const answers = (lead) => ({
      "/rest/v1/rpc/dc_fetch_admins": [200, [{ id: ASHA }, { id: RAVI }]],
      "GET /rest/v1/dc_task_assignees": [200, []],
      [`PATCH ${LEADS}`]: [200, [lead]],
    });
    const emails = fakeEmail();
    fakeDatabase(answers({ deleted_at: "2026-12-01T10:00:00Z" }));
    expect((await remove()).statusCode).toBe(200);
    await waitABit();
    expect(emails).toEqual([]);

    fakeDatabase(answers({ deleted_at: null }));
    expect((await remove()).statusCode).toBe(200);
    await waitForEmails(emails, 1);
    expect(addresses(emails)).toEqual(["asha@example.com"]);
    expect(emails[0].subject).toBe("Farhan gave you new leads");
  });

  test("of imported leads: one email for each owner that the assignment rules picked", async () => {
    const emails = fakeEmail();
    const owners = [ASHA, RAVI, ASHA].map((owner_id) => ({ owner_id }));
    const calls = fakeDatabase({ [`POST ${LEADS}`]: [201, owners] });
    expect((await importRows([row(2), row(3), row(4)])).json()).toEqual({ created: 3, updated: 0, failed: [] });
    await waitForEmails(emails, 2);
    expect(addresses(emails)).toEqual(["asha@example.com", "ravi@example.com"]);
    expect(emails[0].subject).toBe("Farhan gave you new leads");
    expect(calls.find((call) => call.method === "POST").path).toContain("select=owner_id");
  });
});

describe("nobody gets an email", () => {
  test.each([
    ["when the owner stays the same", () => update({ owner_id: RAVI })],
    ["when the same owner is picked again", () => giveTo(RAVI)],
    ["when an edit has no owner", () => update({ owner_id: undefined })],
    ["for giving a lead to yourself", () => giveTo(ME)],
    ["for adding a lead of your own", () => create({ owner_id: ME })],
  ])("%s", async (_when, save) => {
    const emails = fakeEmail();
    fakeDatabase();
    expect((await save()).statusCode).toBeLessThan(300);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("when the role of the new owner can't open leads", async () => {
    const emails = fakeEmail();
    fakeDatabase();
    const answer = globalThis.fetch;
    const manager = { ...memberWith(ASHA, "Manager"), email: TEAM[ASHA] };
    vi.stubGlobal("fetch", (input, options) =>
      String(input).includes("/dc_team_members") ? Promise.resolve(Response.json([manager])) : answer(input, options),
    );
    expect((await giveTo(ASHA)).statusCode).toBe(200);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("when no lead changed", async () => {
    const emails = fakeEmail();
    fakeDatabase({ [BULK]: [200, 0], [`PATCH ${LEADS}`]: [200, []] });
    expect((await giveMany(ASHA)).json()).toEqual({ changed: 0 });
    expect((await giveTo(ASHA)).statusCode).toBe(404);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("when an import fills leads that are already there", async () => {
    const emails = fakeEmail();
    fakeDatabase();
    expect((await importRows([{ ...row(2), lead_id: LEAD_ID }])).json().updated).toBe(1);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("when the importer may not read every lead, whose import would fail by asking for the owners", async () => {
    const emails = fakeEmail();
    const role = { is_admin: false, permissions: { leads: { read: "own", import: "all" } } };
    const calls = fakeDatabase({
      "/rest/v1/dc_profiles": [200, { team_members: { id: ME, role } }],
      [`POST ${LEADS}`]: [201, null],
    });
    expect((await importRows([row(2)])).json().created).toBe(1);
    await waitABit();
    expect(calls.find((call) => call.method === "POST").path).not.toContain("select=");
    expect(emails).toEqual([]);
  });
});

describe("the same person giving leads to the same owner", () => {
  test("sends one email per 10 minutes, also when two requests come at once", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const emails = fakeEmail();
    fakeDatabase();
    await Promise.all([giveTo(ASHA), giveTo(ASHA, OTHER_LEAD)]);
    await giveMany(ASHA);
    await waitABit();
    expect(emails).toHaveLength(1);

    vi.setSystemTime(Date.now() + 10 * 60 * 1000);
    await giveTo(ASHA);
    await waitForEmails(emails, 2);
  });

  test("does not hold back the email to another owner, or from another person", async () => {
    const emails = fakeEmail();
    fakeDatabase();
    await giveMany(ASHA);
    await waitForEmails(emails, 1);
    await giveMany(RAVI);
    await waitForEmails(emails, 2);
    token = await makeToken({ userId: randomUUID() });
    await giveMany(ASHA);
    await waitForEmails(emails, 3);
    expect(addresses(emails)).toEqual(["asha@example.com", "ravi@example.com", "asha@example.com"]);
  });
});

describe("the lead is saved", () => {
  test("when the email fails", async () => {
    const emails = fakeEmail(() => {
      throw emailError("ETIMEDOUT");
    });
    fakeDatabase();
    const answer = await create();
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ id: LEAD_ID, name: "Asha", not_saved: [] });
    await waitForEmails(emails, 1);
  });

  test("when the old owner can't be read, without an email", async () => {
    const emails = fakeEmail();
    fakeDatabase({ [`GET ${LEADS}`]: [400, { code: "XX000", message: "broken" }] });
    expect((await giveTo(ASHA)).statusCode).toBe(200);
    await waitABit();
    expect(emails).toEqual([]);
  });
});
