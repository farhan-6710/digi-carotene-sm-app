import { describe, expect, test } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const token = await makeToken();
const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const NOTE_ID = "33333333-3333-4333-8333-333333333333";
const LEADS = "/rest/v1/dc_leads";
const NOTES = "/rest/v1/dc_lead_notes";
const FOLLOW_UPS = "/rest/v1/dc_lead_follow_ups";
const params = (call) => new URL(call.path, "http://supabase").searchParams;
const NOT_ALLOWED = [403, { code: "42501", message: "row level security", details: null, hint: null }];

describe("one lead", () => {
  const LEAD = { id: LEAD_ID, name: "Priya" };

  test("comes with everything on its page", async () => {
    const calls = fakeSupabase({
      [LEADS]: [200, LEAD],
      [NOTES]: [200, [{ id: NOTE_ID, body: "Hi" }]],
      "/rest/v1/": [200, []],
    });
    expect((await send("GET", `/leads/${LEAD_ID}`, { token })).json()).toEqual({
      lead: LEAD,
      notes: [{ id: NOTE_ID, body: "Hi" }],
      follow_ups: [],
      tasks: [],
      meetings: [],
      calls: [],
      stage_history: [],
      audit: [],
    });
    const audit = calls.find((call) => call.path.startsWith("/rest/v1/dc_audit_log"));
    expect(params(audit).get("entity_id")).toBe(`eq.${LEAD_ID}`);
    expect(params(audit).get("limit")).toBe("500");
  });

  test("goes past 1,000 notes", async () => {
    fakeSupabase({ [LEADS]: [200, LEAD], "/rest/v1/": [200, []] });
    const page = Array.from({ length: 1000 }, (_, index) => ({ id: index }));
    const fakeFetch = globalThis.fetch;
    globalThis.fetch = (input, options) =>
      String(input).includes("dc_lead_notes") && String(input).includes("offset=0")
        ? Response.json(page)
        : fakeFetch(input, options);
    expect((await send("GET", `/leads/${LEAD_ID}`, { token })).json().notes).toHaveLength(1000);
  });

  test("is a 404 when it is missing or hidden, and nothing else is read", async () => {
    // Supabase answers 200 with no row
    const calls = fakeSupabase({ [LEADS]: [200, []] });
    expect((await send("GET", `/leads/${LEAD_ID}`, { token })).statusCode).toBe(404);
    expect(calls).toHaveLength(1);
    expect((await send("GET", "/leads/not-an-id", { token })).statusCode).toBe(404);
  });

  test("is an error, not a 404, when one part fails to load", async () => {
    fakeSupabase({
      [LEADS]: [200, LEAD],
      "/rest/v1/dc_lead_calls": [500, { code: "XX000", message: "secret", details: null }],
      "/rest/v1/": [200, []],
    });
    const answer = await send("GET", `/leads/${LEAD_ID}`, { token });
    expect(answer.statusCode).toBe(500);
    expect(answer.body).not.toContain("secret");
  });

  test("needs a login", async () => {
    expect((await send("GET", `/leads/${LEAD_ID}`)).statusCode).toBe(401);
  });
});

test("the sales history gives empty lists to someone who may not read the lead", async () => {
  fakeSupabase({ "/rest/v1/": [200, []] });
  const answer = await send("GET", `/leads/${LEAD_ID}/history`, { token });
  expect(answer.statusCode).toBe(200);
  expect(answer.json()).toEqual({ stages: [], notes: [] });
});

describe("notes", () => {
  test("saves the text without spaces around it, and never an author", async () => {
    const calls = fakeSupabase({ [NOTES]: [201, null] });
    const body = { body: " Called back ", author_id: LEAD_ID };
    expect((await send("POST", `/leads/${LEAD_ID}/notes`, { token, body })).statusCode).toBe(201);
    expect(calls[0].body).toEqual({ lead_id: LEAD_ID, body: "Called back" });
  });

  test("refuses an empty note", async () => {
    const calls = fakeSupabase();
    for (const [method, url] of [["POST", `/leads/${LEAD_ID}/notes`], ["PUT", `/lead-notes/${NOTE_ID}`]]) {
      const answer = await send(method, url, { token, body: { body: "  " } });
      expect(answer.statusCode).toBe(400);
      expect(answer.json()).toEqual({ error: "Note cannot be empty." });
    }
    expect(calls).toHaveLength(0);
  });

  test("someone who may not change the lead can't add one", async () => {
    fakeSupabase({ [NOTES]: NOT_ALLOWED });
    const answer = await send("POST", `/leads/${LEAD_ID}/notes`, { token, body: { body: "Hi" } });
    expect(answer.statusCode).toBe(403);
  });

  test("the author changes and deletes a note", async () => {
    const calls = fakeSupabase({ [NOTES]: [200, [{ id: NOTE_ID }]] });
    expect((await send("PUT", `/lead-notes/${NOTE_ID}`, { token, body: { body: " New " } })).statusCode).toBe(200);
    expect(calls[0].body).toEqual({ body: "New" });
    expect((await send("DELETE", `/lead-notes/${NOTE_ID}`, { token })).statusCode).toBe(200);
  });

  test("of someone else can't be changed, and the message says so", async () => {
    fakeSupabase({ [NOTES]: [200, []] });
    const edit = await send("PUT", `/lead-notes/${NOTE_ID}`, { token, body: { body: "New" } });
    expect(edit.statusCode).toBe(404);
    expect(edit.json()).toEqual({ error: "You don't have permission to edit this note." });
    const remove = await send("DELETE", `/lead-notes/${NOTE_ID}`, { token });
    expect(remove.statusCode).toBe(404);
    expect(remove.json()).toEqual({ error: "You don't have permission to delete this note." });
  });
});

describe("follow-ups", () => {
  const FOLLOW_UP = { date: "2026-12-31", time: "11:00 AM", note: "" };
  const setNext = (body) => send("PUT", `/leads/${LEAD_ID}/follow-up`, { token, body });

  test("the next one moves the earliest open one, and an empty note is saved as empty", async () => {
    const calls = fakeSupabase({ [FOLLOW_UPS]: [200, [{ id: "f1" }]] });
    expect((await setNext(FOLLOW_UP)).statusCode).toBe(200);
    expect(params(calls[0]).get("order")).toBe("due_at.asc,id.asc");
    expect(calls[1].method).toBe("PATCH");
    expect(calls[1].body).toEqual({ follow_up_date: "2026-12-31", follow_up_time: "11:00 AM", note: null });
  });

  test("the next one is made when none is open", async () => {
    const calls = fakeSupabase({ [`GET ${FOLLOW_UPS}`]: [200, []], [FOLLOW_UPS]: [201, null] });
    expect((await setNext(FOLLOW_UP)).statusCode).toBe(200);
    expect(calls[1]).toMatchObject({ method: "POST", body: { lead_id: LEAD_ID, status: "pending" } });
  });

  test("a follow-up that did not change is not a success", async () => {
    fakeSupabase({ [`GET ${FOLLOW_UPS}`]: [200, [{ id: "f1" }]], [FOLLOW_UPS]: [200, []] });
    expect((await setNext(FOLLOW_UP)).statusCode).toBe(404);
    const answer = await send("PUT", `/lead-follow-ups/${NOTE_ID}`, { token, body: FOLLOW_UP });
    expect(answer.statusCode).toBe(404);
  });

  test("one is moved to another day", async () => {
    const calls = fakeSupabase({ [FOLLOW_UPS]: [200, [{ id: NOTE_ID }]] });
    const body = { ...FOLLOW_UP, note: " Ask again " };
    expect((await send("PUT", `/lead-follow-ups/${NOTE_ID}`, { token, body })).statusCode).toBe(200);
    expect(params(calls[0]).get("id")).toBe(`eq.${NOTE_ID}`);
    expect(calls[0].body.note).toBe("Ask again");
  });

  test("refuses a day or time that is not valid", async () => {
    const calls = fakeSupabase();
    for (const body of [{}, { date: "tomorrow" }, { date: "2026-12-31", time: "25:00" }]) {
      expect((await setNext(body)).statusCode).toBe(400);
      expect((await send("PUT", `/lead-follow-ups/${NOTE_ID}`, { token, body })).statusCode).toBe(400);
    }
    expect(calls).toHaveLength(0);
  });
});
