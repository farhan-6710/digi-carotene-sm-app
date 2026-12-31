import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const OWNER_ID = "22222222-2222-4222-8222-222222222222";
const LEADS = "/rest/v1/dc_leads";
const FOLLOW_UPS = "/rest/v1/dc_lead_follow_ups";
const NOTES = "/rest/v1/dc_lead_notes";
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const refuse = (message) => [400, { code: "P0001", message, details: null, hint: null }];

// What the form sends for a new lead
const LEAD = {
  name: " Priya Sharma ",
  company: "",
  phone: "98765 43210",
  phone_country: "IN",
  email: " Priya@Example.com ",
  source: "website",
  campaign: "",
  stage: "new",
  owner_id: OWNER_ID,
  service_interest: ["seo"],
  expected_value_monthly: null,
  deal_type: "retainer",
  website: "",
  industry: null,
  city: "Hyderabad",
  tags: [],
  lost_reason: "",
  lost_note: "",
  follow_up: { date: "2026-12-31", time: "11:00 AM", note: " Call first " },
  first_note: " Wants a website ",
};

// Supabase when everything is saved. `answers` replaces some of it: named first they are found first,
// and named last they win
const fakeSaves = (answers = {}) =>
  fakeSupabase({
    ...answers,
    [LEADS]: [200, { id: LEAD_ID, name: "Priya Sharma" }],
    [`GET ${FOLLOW_UPS}`]: [200, []],
    [FOLLOW_UPS]: [201, null],
    [NOTES]: [201, null],
    ...answers,
  });

describe("the list", () => {
  test("gives the leads that are not deleted, newest first", async () => {
    const calls = fakeSupabase({ [LEADS]: [200, [{ id: LEAD_ID }]] });
    expect((await send("GET", "/leads", { token })).json()).toEqual([{ id: LEAD_ID }]);
    expect(params(calls[0]).get("deleted_at")).toBe("is.null");
    expect(params(calls[0]).get("order")).toBe("created_at.desc,id.asc");
  });

  test("gives only the deleted ones when asked", async () => {
    const calls = fakeSupabase({ [LEADS]: [200, []] });
    await send("GET", "/leads?deleted=1", { token });
    expect(params(calls[0]).get("deleted_at")).toBe("not.is.null");
  });

  test("goes past 1,000 leads", async () => {
    fakeSupabase({ [LEADS]: [200, []] });
    const page = Array.from({ length: 1000 }, (_, index) => ({ id: index }));
    const fakeFetch = globalThis.fetch;
    globalThis.fetch = (input, options) =>
      String(input).includes("offset=0") ? Response.json(page) : fakeFetch(input, options);
    expect((await send("GET", "/leads", { token })).json()).toHaveLength(1000);
  });

  test("needs a login", async () => {
    expect((await send("GET", "/leads")).statusCode).toBe(401);
    expect((await send("POST", "/leads", { body: LEAD })).statusCode).toBe(401);
  });
});

describe("adding a lead", () => {
  test("saves the lead, then its follow-up, then its first note", async () => {
    const calls = fakeSaves();
    const answer = await send("POST", "/leads", { token, body: LEAD });
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ id: LEAD_ID, name: "Priya Sharma", not_saved: [] });

    const writes = calls.filter((call) => call.method === "POST");
    expect(writes.map((call) => call.path.split("?")[0])).toEqual([LEADS, FOLLOW_UPS, NOTES]);
    expect(writes[0].body).toMatchObject({
      name: "Priya Sharma",
      company: null,
      email: "priya@example.com",
      phone: "+91 98765 43210",
      phone_e164: "+919876543210",
      owner_id: OWNER_ID,
      lost_reason: null,
    });
    expect(writes[1].body).toEqual({
      lead_id: LEAD_ID,
      follow_up_date: "2026-12-31",
      follow_up_time: "11:00 AM",
      note: "Call first",
      status: "pending",
    });
    expect(writes[2].body).toEqual({ lead_id: LEAD_ID, body: "Wants a website" });
  });

  test("a follow-up that fails does not fail the lead, and the note is still saved", async () => {
    const calls = fakeSaves({ [`POST ${FOLLOW_UPS}`]: refuse("No.") });
    const answer = await send("POST", "/leads", { token, body: LEAD });
    expect(answer.statusCode).toBe(201);
    expect(answer.json().not_saved).toEqual(["next follow-up"]);
    expect(calls.filter((call) => call.method === "POST" && call.path.startsWith(LEADS))).toHaveLength(1);
    expect(calls.some((call) => call.path.startsWith(NOTES))).toBe(true);
  });

  test("tells when the first note was not saved", async () => {
    fakeSaves({ [NOTES]: refuse("No.") });
    expect((await send("POST", "/leads", { token, body: LEAD })).json().not_saved).toEqual(["first note"]);
  });

  test("a closed lead gets no follow-up", async () => {
    const calls = fakeSaves();
    const body = { ...LEAD, stage: "lost", lost_reason: "budget", follow_up: null, first_note: "" };
    expect((await send("POST", "/leads", { token, body })).statusCode).toBe(201);
    expect(calls).toHaveLength(1);
  });

  test("passes on what the database says, and saves nothing else", async () => {
    const calls = fakeSaves({ [`POST ${LEADS}`]: refuse("Pick an active owner.") });
    const answer = await send("POST", "/leads", { token, body: LEAD });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error: "Pick an active owner." });
    expect(calls).toHaveLength(1);
  });

  test("reads a phone number by its country", async () => {
    const calls = fakeSaves();
    await send("POST", "/leads", { token, body: { ...LEAD, phone: "020 7946 0958", phone_country: "GB" } });
    expect(calls[0].body.phone_e164).toBe("+442079460958");
  });

  test.each([
    [{ name: " " }, "Lead name is required."],
    [{ phone: "", email: "" }, "Add a phone number or an email."],
    [{ phone: "12345" }, "Enter a valid phone number."],
    [{ phone_country: "XX" }, "Enter a valid phone number."],
    [{ email: "priya@example" }, "Enter a valid email address."],
    [{ source: "" }, "Source is required."],
    [{ stage: "hot" }, "Pick a stage from the list."],
    [{ owner_id: null }, "Owner is required."],
    [{ owner_id: undefined }, "Owner is required."],
    [{ follow_up: null }, "Pick the next follow-up date."],
    [{ follow_up: { date: "tomorrow" } }, "Enter a valid follow-up date."],
    [{ follow_up: { date: "2026-12-31", time: "25:00" } }, "Enter a valid follow-up time."],
    [{ stage: "junk" }, "Lost reason is required."],
    [{ expected_value_monthly: -1 }, "Deal value must be a positive number."],
    [{ expected_value_monthly: "12" }, "Deal value must be a positive number."],
    [{ stage: "won" }, "Deal value is required from Proposal Sent onward."],
    [{ deal_type: "yearly" }, "Pick a deal type from the list."],
    [{ service_interest: "seo" }, "Pick services from the list."],
    [{ tags: [""] }, "Every tag needs some text."],
  ])("refuses %o", async (change, error) => {
    const calls = fakeSaves();
    const answer = await send("POST", "/leads", { token, body: { ...LEAD, ...change } });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error });
    expect(calls).toHaveLength(0);
  });
});

describe("editing a lead", () => {
  // The form leaves out an owner that did not change. undefined is not sent
  const EDIT = { ...LEAD, owner_id: undefined, first_note: undefined, follow_up: { date: "2026-12-31", time: "" } };
  const SAVED = { [`PATCH ${LEADS}`]: [200, [{ id: LEAD_ID, name: "Priya Sharma" }]] };

  test("moves the earliest open follow-up and keeps its note, and sends no owner that did not change", async () => {
    const calls = fakeSaves({
      ...SAVED,
      [`GET ${FOLLOW_UPS}`]: [200, [{ id: "f1" }]],
      [`PATCH ${FOLLOW_UPS}`]: [200, [{ id: "f1" }]],
    });
    const answer = await send("PUT", `/leads/${LEAD_ID}`, { token, body: EDIT });
    expect(answer.json()).toEqual({ id: LEAD_ID, name: "Priya Sharma", not_saved: [] });
    expect(calls[0].body).not.toHaveProperty("owner_id");
    expect(params(calls[1]).get("order")).toBe("due_at.asc,id.asc");
    expect(params(calls[1]).get("status")).toBe("eq.pending");
    expect(calls[2].method).toBe("PATCH");
    expect(calls[2].body).toEqual({ follow_up_date: "2026-12-31", follow_up_time: "" });
  });

  test("makes a follow-up when there is none", async () => {
    const calls = fakeSaves(SAVED);
    await send("PUT", `/leads/${LEAD_ID}`, { token, body: EDIT });
    expect(calls.at(-1)).toMatchObject({ method: "POST", body: { lead_id: LEAD_ID, status: "pending" } });
  });

  test("tells when the follow-up was not saved", async () => {
    fakeSaves({ ...SAVED, [`GET ${FOLLOW_UPS}`]: [200, [{ id: "f1" }]], [`PATCH ${FOLLOW_UPS}`]: [200, []] });
    const answer = await send("PUT", `/leads/${LEAD_ID}`, { token, body: EDIT });
    expect(answer.json().not_saved).toEqual(["next follow-up"]);
  });

  test("a lead that is missing or not theirs is a 404, and nothing else is saved", async () => {
    const calls = fakeSaves({ [`PATCH ${LEADS}`]: [200, []] });
    expect((await send("PUT", `/leads/${LEAD_ID}`, { token, body: EDIT })).statusCode).toBe(404);
    expect(calls).toHaveLength(1);
  });

  test("an unowned lead needs an owner", async () => {
    const answer = await send("PUT", `/leads/${LEAD_ID}`, { token, body: { ...EDIT, owner_id: null } });
    expect(answer.json()).toEqual({ error: "Owner is required." });
  });
});

describe("moving a lead to another stage", () => {
  const move = (body) => send("PUT", `/leads/${LEAD_ID}/stage`, { token, body });

  test("sends only what the stage needs, and answers the lead", async () => {
    const calls = fakeSupabase({ [LEADS]: [200, [{ id: LEAD_ID, stage: "lost" }]] });
    expect((await move({ stage: "contacted", lost_reason: "budget" })).json()).toEqual({ id: LEAD_ID, stage: "lost" });
    expect(calls[0].body).toEqual({ stage: "contacted" });

    await move({ stage: "lost", lost_reason: "other", lost_note: " Moved away " });
    expect(calls[1].body).toEqual({ stage: "lost", lost_reason: "other", lost_note: "Moved away" });

    await move({ stage: "won", expected_value_monthly: 25000, deal_type: "one_time" });
    expect(calls[2].body).toEqual({ stage: "won", expected_value_monthly: 25000, deal_type: "one_time" });
  });

  test("refuses unknown stages, a missing reason and a wrong value", async () => {
    const calls = fakeSupabase();
    expect((await move({ stage: "hot" })).statusCode).toBe(400);
    expect((await move({ stage: "lost" })).json()).toEqual({ error: "Lost reason is required." });
    expect((await move({ stage: "won", expected_value_monthly: -5 })).statusCode).toBe(400);
    expect(calls).toHaveLength(0);
  });

  test("passes on the rules of the database, and answers 404 when no lead changed", async () => {
    fakeSupabase({ [LEADS]: refuse("A converted lead stays Won.") });
    expect((await move({ stage: "new" })).json()).toEqual({ error: "A converted lead stays Won." });
    fakeSupabase({ [LEADS]: [200, []] });
    expect((await move({ stage: "new" })).statusCode).toBe(404);
  });
});

test("gives a lead another owner", async () => {
  const change = (body) => send("PUT", `/leads/${LEAD_ID}/owner`, { token, body });
  const calls = fakeSupabase({ [LEADS]: [200, [{ id: LEAD_ID }]] });
  expect((await change({ owner_id: OWNER_ID })).statusCode).toBe(200);
  expect(calls[0].body).toEqual({ owner_id: OWNER_ID });
  expect((await change({ owner_id: "me" })).statusCode).toBe(400);
  fakeSupabase({ [LEADS]: [200, []] });
  expect((await change({ owner_id: OWNER_ID })).statusCode).toBe(404);
});

describe("the star of a lead", () => {
  const STARS = "/rest/v1/dc_lead_stars";
  const signedInAs = (team_member_id) => ({ "/rest/v1/dc_profiles": [200, [{ team_member_id }]] });
  const star = (body) => send("PUT", `/leads/${LEAD_ID}/star`, { token, body });
  const writes = (calls) => calls.filter((call) => call.method !== "GET");

  test("is added and taken away for the signed-in member only", async () => {
    const calls = fakeSupabase({ ...signedInAs(OWNER_ID), [LEADS]: [200, [{ id: LEAD_ID }]], [STARS]: [200, []] });
    expect((await star({ is_starred: true, team_member_id: "other" })).statusCode).toBe(200);
    expect((await star({ is_starred: false })).statusCode).toBe(200);
    const [added, removed] = writes(calls);
    expect([added.method, added.body]).toEqual(["POST", { lead_id: LEAD_ID, team_member_id: OWNER_ID }]);
    expect(removed.method).toBe("DELETE");
    expect(params(removed).get("lead_id")).toBe(`eq.${LEAD_ID}`);
    expect(params(removed).get("team_member_id")).toBe(`eq.${OWNER_ID}`);
  });

  test("needs a true or false, a lead they may see, and someone of the team", async () => {
    const calls = fakeSupabase({ ...signedInAs(OWNER_ID), [LEADS]: [200, []] });
    expect((await star({})).statusCode).toBe(400);
    expect((await star({ is_starred: true })).statusCode).toBe(404);
    const clientCalls = fakeSupabase({ ...signedInAs(null), [LEADS]: [200, [{ id: LEAD_ID }]] });
    expect((await star({ is_starred: true })).statusCode).toBe(404);
    expect(writes([...calls, ...clientCalls])).toEqual([]);
  });
});
