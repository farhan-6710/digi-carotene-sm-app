import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const CLIENT_ID = "44444444-4444-4444-8444-444444444444";
const MANAGER_ID = "55555555-5555-4555-8555-555555555555";
const HOME = "http://localhost:5173/auth";
const CONVERT = "/rest/v1/rpc/dc_convert_lead_to_client";
const MEMBERS = "/rest/v1/dc_team_members";
const DUPLICATES = "/rest/v1/rpc/dc_crm_find_duplicates";
const OTP = "/auth/v1/otp";
const params = (call) => new URL(call.path, "http://supabase").searchParams;

const BODY = {
  existing_client_id: null,
  client: {
    client_name: " Acme ",
    primary_contact_name: "Priya",
    mobile_number: "+91 98765 43210",
    email: " Client@Brand.co ",
    services: ["seo"],
    retainer_monthly: 25000,
    account_owner_id: null,
  },
  project: null,
  invite: false,
  redirect_to: HOME,
};
const convert = (change) => send("POST", `/leads/${LEAD_ID}/client`, { token, body: { ...BODY, ...change } });

describe("converting a lead", () => {
  test("is one database call, and sends no invite that was not asked for", async () => {
    const calls = fakeSupabase({ [CONVERT]: [200, CLIENT_ID] });
    const answer = await convert({ project: { type: "social", manager_id: MANAGER_ID } });
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ client_id: CLIENT_ID, invite_failed: false });
    expect(calls.map((call) => call.path.split("?")[0])).toEqual([MEMBERS, CONVERT]);
    expect(calls[1].body).toMatchObject({
      p_lead_id: LEAD_ID,
      p_client: { client_name: "Acme", email: "client@brand.co", retainer_monthly: 25000, services: ["seo"] },
      p_project: { type: "social", manager_id: MANAGER_ID, project_name: "Acme" },
      p_existing_client_id: null,
    });
  });

  test("refuses the email of a team member for a new client", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, [{ id: MANAGER_ID }]] });
    const answer = await convert({ invite: true });
    expect(answer.statusCode).toBe(409);
    expect(answer.json().error).toContain("belongs to a team member");
    expect(calls).toHaveLength(1);
  });

  test("links to a client that exists", async () => {
    const calls = fakeSupabase({ [MEMBERS]: [200, [{ id: MANAGER_ID }]], [CONVERT]: [200, CLIENT_ID] });
    await convert({ existing_client_id: CLIENT_ID });
    expect(calls[0].body.p_existing_client_id).toBe(CLIENT_ID);
  });

  test("the invite goes out after the client is made", async () => {
    const calls = fakeSupabase({ [CONVERT]: [200, CLIENT_ID] });
    expect((await convert({ invite: true })).json()).toEqual({ client_id: CLIENT_ID, invite_failed: false });
    expect(calls.map((call) => call.path.split("?")[0])).toEqual([MEMBERS, CONVERT, OTP]);
    expect(calls[2].body).toEqual({ email: "client@brand.co", create_user: true });
  });

  test("a failed invite still says that the client was made", async () => {
    fakeSupabase({ [CONVERT]: [200, CLIENT_ID], [OTP]: [429, { msg: "Too many emails" }] });
    const answer = await convert({ invite: true });
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ client_id: CLIENT_ID, invite_failed: true });
  });

  test("someone who may not convert the lead can't send an invite either", async () => {
    const message = "Lead not found or you cannot convert it.";
    const calls = fakeSupabase({ [CONVERT]: [400, { code: "P0001", message, details: null, hint: null }] });
    const answer = await convert({ invite: true });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error: message });
    expect(calls.some((call) => call.path.startsWith(OTP))).toBe(false);
  });

  test("says that the email belongs to another client", async () => {
    fakeSupabase({ [CONVERT]: [409, { code: "23505", message: "duplicate key", details: "x", hint: null }] });
    const answer = await convert();
    expect(answer.statusCode).toBe(409);
    expect(answer.json()).toEqual({ error: "A client with this portal email already exists." });
  });

  test.each([
    [{ client: null }, "Client name is required."],
    [{ client: { ...BODY.client, client_name: " " } }, "Client name is required."],
    [{ client: { ...BODY.client, retainer_monthly: -1 } }, "Monthly retainer must be a positive amount."],
    [{ existing_client_id: "acme" }, "Pick a client from the list."],
    [{ project: { type: "tv", manager_id: MANAGER_ID } }, "Pick a project type from the list."],
    [{ project: { type: "ads", manager_id: null } }, "Pick a project manager for the first project."],
    [{ client: { ...BODY.client, email: null }, invite: true }, "An email is required to invite the client."],
    [{ invite: true, redirect_to: "https://example.com" }, "This return address is not allowed."],
  ])("refuses %o before anything is made", async (change, error) => {
    const calls = fakeSupabase();
    const answer = await convert(change);
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
    expect(calls).toHaveLength(0);
  });
});

describe("clients that look like the lead", () => {
  const LEAD = { name: "Priya", company: "100% _Fit\\", email: "a@b.co", phone_e164: "+919876543210" };
  const find = () => send("GET", `/leads/${LEAD_ID}/matching-clients`, { token });

  test("puts the same contact first and shows each client once", async () => {
    fakeSupabase({
      "/rest/v1/dc_leads": [200, [LEAD]],
      [DUPLICATES]: [200, [{ kind: "client", id: "c1", name: "Acme" }, { kind: "lead", id: "l2", name: "Other" }]],
      "/rest/v1/dc_clients": [200, [{ id: "c1", client_name: "Acme" }, { id: "c2", client_name: "ACME" }]],
    });
    expect((await find()).json()).toEqual([
      { id: "c1", client_name: "Acme" },
      { id: "c2", client_name: "ACME" },
    ]);
  });

  test("reads %, _ and \\ in a name as ordinary characters", async () => {
    const calls = fakeSupabase({
      "/rest/v1/dc_leads": [200, [LEAD]],
      [DUPLICATES]: [200, []],
      "/rest/v1/dc_clients": [200, []],
    });
    await find();
    const search = calls.find((call) => call.path.startsWith("/rest/v1/dc_clients"));
    expect(params(search).get("client_name")).toBe("ilike.100\\% \\_Fit\\\\");
  });

  test("is a 404 for a lead that is missing or hidden", async () => {
    fakeSupabase({ "/rest/v1/dc_leads": [200, []] });
    expect((await find()).statusCode).toBe(404);
  });
});
