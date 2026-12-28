import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { EMAIL_KEY, emailError, fakeEmail } from "./fakeEmail";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const LEAD_ID = "11111111-1111-4111-8111-111111111111";
const ASHA = "22222222-2222-4222-8222-222222222222";
const RAVI = "22222222-2222-4222-8222-222222222223";
const MEETING = {
  title: "Pitch <b>& plan</b>",
  from_date: "2026-12-31",
  from_time: "11:00 AM",
  to_date: "2026-12-31",
  to_time: "11:30 AM",
  venue: "online",
  meeting_link: "https://meet.google.com/abc?a=1&b=2",
  owner_id: null,
  attendee_ids: [ASHA, RAVI],
};
const SAVED = { id: "33333333-3333-4333-8333-333333333333", ...MEETING };
const PEOPLE = [{ email: " Asha@Example.com " }, { email: "ravi@example.com" }];
const database = (people = PEOPLE, saved = SAVED) => ({
  "POST /rest/v1/dc_lead_meetings": [201, saved],
  "GET /rest/v1/dc_team_members": [200, people],
});

// Each test is another user, because the emails are counted per user
let token;
let logged;
const plan = (change) => send("POST", `/leads/${LEAD_ID}/meetings`, { token, body: { ...MEETING, ...change } });
const saves = (calls) => calls.filter((call) => call.method === "POST");

beforeEach(async () => {
  token = await makeToken({ userId: randomUUID() });
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(logged.mock.calls)).not.toMatch(new RegExp(`${EMAIL_KEY}|@example.com`));
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("inviting the attendees of a new meeting", () => {
  test("each one gets an email of their own, to the address in the team list", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database());
    const answer = await plan();
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ success: true, invites_sent: 2, invites_failed: 0, invite_error: null });
    expect(emails.map((email) => email.to)).toEqual([
      [{ name: "", address: "asha@example.com" }],
      [{ name: "", address: "ravi@example.com" }],
    ]);
    expect(new URL(calls[1].path, "http://supabase").searchParams.get("id")).toBe(`in.(${ASHA},${RAVI})`);
  });

  test("the email has the times, the venue, the link and the calendar file, and typed text is escaped", async () => {
    const emails = fakeEmail();
    fakeSupabase(database());
    await plan();
    const [{ subject, html, attachments }] = emails;
    expect(subject).toBe("Meeting: Pitch <b>& plan</b>");
    expect(html).toContain("Pitch &lt;b&gt;&amp; plan&lt;/b&gt;");
    expect(html).toContain("From: 31 Dec 2026, 11:00 AM (India time)");
    expect(html).toContain("To: 31 Dec 2026, 11:30 AM (India time)");
    expect(html).toContain("Venue: Online");
    expect(html).toContain('<a href="https://meet.google.com/abc?a=1&amp;b=2">');
    expect(attachments).toHaveLength(1);
    expect(attachments[0]).toMatchObject({ filename: "meeting.ics", contentType: "text/calendar; charset=utf-8; method=PUBLISH" });
    expect(attachments[0].content).toContain("DTSTART:20261231T053000Z\r\nDTEND:20261231T060000Z");
    expect(attachments[0].content).toContain("LOCATION:Online");
    expect(attachments[0].content).toContain("PRODID:-//Sunrise & Co Media//CRM//EN");
  });

  test("without attendees nobody is looked up and nothing is sent", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase(database([], { ...SAVED, attendee_ids: [] }));
    const answer = await plan({ attendee_ids: [] });
    expect(answer.json()).toEqual({ success: true, invites_sent: 0, invites_failed: 0, invite_error: null });
    expect(calls).toHaveLength(1);
    expect(emails).toEqual([]);
  });

  test("someone without an address is skipped, and one address gets one email", async () => {
    const emails = fakeEmail();
    fakeSupabase(database([{ email: null }, { email: " " }, { email: "ravi@example.com" }, { email: "Ravi@example.com" }]));
    expect((await plan()).json()).toMatchObject({ invites_sent: 1, invites_failed: 0 });
    expect(emails).toHaveLength(1);
  });
});

describe("a meeting stays saved, once, when", () => {
  test("one email fails, and the others still go out", async () => {
    fakeEmail(({ to }) => {
      if (to[0].address.startsWith("asha")) throw emailError("EENVELOPE", "550 no such user");
      return { rejected: [] };
    });
    const calls = fakeSupabase(database());
    const answer = await plan();
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toMatchObject({ invites_sent: 1, invites_failed: 1 });
    expect(answer.body).not.toContain("no such user");
    expect(saves(calls)).toHaveLength(1);
  });

  test("the mail server can't be reached, which is tried only once", async () => {
    const emails = fakeEmail(() => {
      throw emailError("ETIMEDOUT");
    });
    const calls = fakeSupabase(database());
    expect((await plan()).json()).toEqual({
      success: true,
      invites_sent: 0,
      invites_failed: 2,
      invite_error: "Could not reach the email service. Try again in a moment.",
    });
    expect(emails).toHaveLength(1);
    expect(saves(calls)).toHaveLength(1);
  });

  test("email is not set up", async () => {
    fakeSupabase(database());
    const answer = await plan();
    expect(answer.statusCode).toBe(201);
    expect(answer.json().invite_error).toBe("Email is not set up on the server yet. An admin needs to set RESEND_API_KEY.");
  });

  test("the addresses can't be loaded", async () => {
    const emails = fakeEmail();
    fakeSupabase({ ...database(), "GET /rest/v1/dc_team_members": [500, { code: "XX000", message: "broken" }] });
    const answer = await plan();
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toMatchObject({ invites_sent: 0, invites_failed: 2, invite_error: "Something went wrong." });
    expect(emails).toEqual([]);
  });
});

describe("changing a meeting", () => {
  const change = (body) => send("PUT", `/lead-meetings/${SAVED.id}`, { token, body: { ...MEETING, ...body } });

  test("saves only an open meeting, and emails the attendees the new details", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase({ ...database(), "PATCH /rest/v1/dc_lead_meetings": [200, [SAVED]] });
    const answer = await change({ from_time: "10:00 AM" });
    expect(answer.statusCode).toBe(200);
    expect(answer.json()).toMatchObject({ success: true, invites_sent: 2 });
    expect(new URL(calls[0].path, "http://supabase").searchParams.get("status")).toBe("neq.completed");
    expect(calls[0].body).toMatchObject({ from_time: "10:00 AM", status: "pending" });
    expect(emails[0].subject).toBe("Meeting changed: Pitch <b>& plan</b>");
    expect(emails[0].html).toContain("The details of this meeting changed.");
  });

  test("a wrong value, or a meeting that is done or not theirs, changes and sends nothing", async () => {
    const emails = fakeEmail();
    const calls = fakeSupabase({ ...database(), "PATCH /rest/v1/dc_lead_meetings": [200, []] });
    expect((await change({ to_time: "9:00 AM" })).statusCode).toBe(400);
    expect(calls).toHaveLength(0);
    expect((await change()).statusCode).toBe(404);
    expect(emails).toEqual([]);
  });
});

test("a meeting that could not be saved sends nothing", async () => {
  const emails = fakeEmail();
  fakeSupabase({ "POST /rest/v1/dc_lead_meetings": [403, { code: "42501", message: "row-level security", details: null }] });
  expect((await plan()).statusCode).toBe(403);
  expect(emails).toEqual([]);
});

test("after 20 meetings with attendees in 15 minutes the next one waits, but one without attendees is saved", async () => {
  fakeEmail();
  const calls = fakeSupabase(database([]));
  for (let count = 0; count < 20; count += 1) expect((await plan()).statusCode).toBe(201);
  const before = saves(calls).length;
  const answer = await plan();
  expect(answer.statusCode).toBe(429);
  expect(answer.json().error).toContain("nothing was saved or sent");
  expect(saves(calls)).toHaveLength(before);
  expect((await plan({ attendee_ids: [] })).statusCode).toBe(201);
});

describe("deleting a meeting", () => {
  const COMING = { ...SAVED, status: "pending", from_date: "2099-12-31", to_date: "2099-12-31" };
  const remove = (kind = "meeting") => send("DELETE", `/lead-activities/${kind}/${SAVED.id}`, { token });
  const fakeDelete = (meeting) =>
    fakeSupabase({ ...database(), "DELETE /rest/v1/dc_lead_meetings": [200, [meeting]], "DELETE /rest/v1/dc_lead_calls": [200, [meeting]] });
  // Long enough for an email that should not be there
  const waitABit = () => new Promise((resolve) => setTimeout(resolve, 50));

  test("tells each attendee that it will not take place, with escaped text and no calendar file", async () => {
    const emails = fakeEmail();
    fakeDelete(COMING);
    expect((await remove()).json()).toEqual({ success: true });
    await vi.waitFor(() => expect(emails).toHaveLength(2));
    expect(emails.map((email) => email.to[0].address)).toEqual(["asha@example.com", "ravi@example.com"]);
    const [{ subject, html, attachments }] = emails;
    expect(subject).toBe("Meeting cancelled: Pitch <b>& plan</b>");
    expect(html).toContain("This meeting will not take place.");
    expect(html).toContain("Pitch &lt;b&gt;&amp; plan&lt;/b&gt;");
    expect(html).toContain("From: 31 Dec 2099, 11:00 AM (India time)");
    expect(html).toContain("To: 31 Dec 2099, 11:30 AM (India time)");
    expect(html).toContain("Please remove it from your calendar.");
    expect(attachments).toBeUndefined();
  });

  test.each([
    ["is completed", { status: "completed" }],
    ["is over", { from_date: "2020-01-01", to_date: "2020-01-01" }],
    ["has no attendees", { attendee_ids: [] }],
  ])("sends nothing when it %s", async (_when, change) => {
    const emails = fakeEmail();
    const calls = fakeDelete({ ...COMING, ...change });
    expect((await remove()).statusCode).toBe(200);
    await waitABit();
    expect(calls).toHaveLength(1);
    expect(emails).toEqual([]);
  });

  test("sends nothing for a call, or for a meeting that was not deleted", async () => {
    const emails = fakeEmail();
    const calls = fakeDelete(COMING);
    expect((await remove("call")).statusCode).toBe(200);
    expect(new URL(calls[0].path, "http://supabase").searchParams.get("select")).toBe("id");
    fakeSupabase({ "DELETE /rest/v1/dc_lead_meetings": [200, []] });
    expect((await remove()).statusCode).toBe(404);
    await waitABit();
    expect(emails).toEqual([]);
  });

  test("one email that fails stops nothing, but without a connection only one is tried", async () => {
    let emails = fakeEmail(() => {
      throw emailError("EENVELOPE", "550 no such user");
    });
    fakeDelete(COMING);
    expect((await remove()).json()).toEqual({ success: true });
    await vi.waitFor(() => expect(emails).toHaveLength(2));

    emails = fakeEmail(() => {
      throw emailError("ETIMEDOUT");
    });
    expect((await remove()).json()).toEqual({ success: true });
    await waitABit();
    expect(emails).toHaveLength(1);
  });
});
