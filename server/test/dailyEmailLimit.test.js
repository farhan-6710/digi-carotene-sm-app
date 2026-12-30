import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { countEmails, DAILY_EMAIL_LIMIT } from "../lib/emails/dailyEmailLimit";
import { fakeEmail } from "./fakeEmail";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const [ME, ASHA, RAVI, ROW] = ["a1", "a2", "a3", "c1"].map((end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`);
const LIMIT_REACHED = "Today's limit of 100 emails for your organisation is reached. Try again tomorrow.";
const HOME = "http://localhost:5173/auth";
const TEAM = [ASHA, RAVI].map((id) => ({ ...memberWith(id, "Sales Manager"), email: `${id}@example.com` }));
const MEETING = {
  title: "Pitch", from_date: "2099-12-31", from_time: "11:00 AM", to_date: "2099-12-31", to_time: "11:30 AM",
  venue: "online", meeting_link: null, owner_id: null, attendee_ids: [ASHA, RAVI],
};

// Each test is another organisation and another person, so none uses up the limit of the next one
let organisationId;
let token;
let logged;
const database = (answers) =>
  fakeSupabase({
    "/rest/v1/rpc/dc_current_organisation_id": [200, organisationId],
    "/rest/v1/dc_profiles": [200, { team_members: memberWith(ME, "Admin"), team_member: { id: ME, member_name: "Mia" } }],
    "/rest/v1/dc_team_members": [200, TEAM],
    ...answers,
  });
const limitLogs = () => logged.mock.calls.filter(([text]) => text.startsWith("The daily email limit"));

beforeEach(async () => {
  organisationId = randomUUID();
  token = await makeToken({ userId: randomUUID(), expires: "10 years" }); // a test changes the clock
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(logged.mock.calls)).not.toContain("@example.com");
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("the count", () => {
  test("is of people, and an email that is refused counts nobody", () => {
    countEmails(organisationId, DAILY_EMAIL_LIMIT - 1);
    expect(() => countEmails(organisationId, 2)).toThrow(LIMIT_REACHED);
    countEmails(organisationId, 1);
    expect(() => countEmails(organisationId, 1)).toThrow(LIMIT_REACHED);
  });

  test("is separate for each organisation", () => {
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    expect(() => countEmails(randomUUID(), DAILY_EMAIL_LIMIT)).not.toThrow();
  });

  test("starts again at midnight in India", () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-28T18:29:00Z") }); // 23:59 in India
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    expect(() => countEmails(organisationId, 1)).toThrow(LIMIT_REACHED);
    vi.setSystemTime(new Date("2026-12-28T18:30:00Z"));
    expect(() => countEmails(organisationId, DAILY_EMAIL_LIMIT)).not.toThrow();
  });

  test("is logged once a day for each organisation", () => {
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    for (let i = 0; i < 3; i += 1) expect(() => countEmails(organisationId, 1)).toThrow();
    expect(limitLogs()).toEqual([[`The daily email limit is reached for organisation ${organisationId}`]]);
  });
});

describe("a change stays saved at the limit", () => {
  const giveLead = () => {
    database({ "/rest/v1/dc_leads": [200, [{ id: ROW, name: "Priya", owner_id: ME }]] });
    return send("PUT", `/leads/${ROW}/owner`, { token, body: { owner_id: ASHA } });
  };

  test("and its alert is left out", async () => {
    const emails = fakeEmail();
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    const answer = await giveLead();
    expect([answer.statusCode, answer.json()]).toEqual([200, { success: true }]);
    await vi.waitFor(() => expect(limitLogs()).toHaveLength(1));
    expect(emails).toEqual([]);
  });

  test("and an alert below it goes out and counts", async () => {
    const emails = fakeEmail();
    countEmails(organisationId, DAILY_EMAIL_LIMIT - 2);
    await giveLead();
    await vi.waitFor(() => expect(emails).toHaveLength(2)); // the fake database gives both people
    expect(() => countEmails(organisationId, 1)).toThrow(LIMIT_REACHED);
  });

  test("and a meeting says which invites did not go out", async () => {
    const emails = fakeEmail();
    countEmails(organisationId, DAILY_EMAIL_LIMIT - 1);
    database({ "POST /rest/v1/dc_lead_meetings": [201, { id: ROW, ...MEETING }] });
    const answer = await send("POST", `/leads/${ROW}/meetings`, { token, body: MEETING });
    expect(answer.statusCode).toBe(201);
    expect(answer.json()).toEqual({ success: true, invites_sent: 1, invites_failed: 1, invite_error: LIMIT_REACHED });
    expect(emails).toHaveLength(1);
  });

  test("and a deleted meeting is gone", async () => {
    const emails = fakeEmail();
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    database({ "DELETE /rest/v1/dc_lead_meetings": [200, [{ ...MEETING, status: "pending" }]] });
    expect((await send("DELETE", `/lead-activities/meeting/${ROW}`, { token })).statusCode).toBe(200);
    await vi.waitFor(() => expect(limitLogs()).toHaveLength(1));
    expect(emails).toEqual([]);
  });

  test("and a converted lead says that its invite failed", async () => {
    countEmails(organisationId, DAILY_EMAIL_LIMIT);
    const calls = database({ "/rest/v1/rpc/dc_convert_lead_to_client": [200, ROW] });
    const body = { client: { client_name: "Acme", email: "a@acme.co" }, invite: true, redirect_to: HOME };
    const answer = await send("POST", `/leads/${ROW}/client`, { token, body });
    expect([answer.statusCode, answer.json()]).toEqual([201, { client_id: ROW, invite_failed: true }]);
    expect(calls.some((call) => call.path.startsWith("/auth"))).toBe(false);
  });
});

describe("who waits for the email reads that the limit is reached", () => {
  test("for a report, which counts everyone it goes to", async () => {
    const emails = fakeEmail();
    database();
    countEmails(organisationId, DAILY_EMAIL_LIMIT - 2);
    const emailReport = async (people) => {
      const form = new FormData();
      people.forEach((email) => form.append("to", email));
      const fields = { from_date: "2026-03-01", to_date: "2026-03-31", account_count: 1, pdf: new Blob(["%PDF-1.3"]) };
      Object.entries(fields).forEach(([name, value]) => form.append(name, value));
      const request = new Response(form);
      const body = Buffer.from(await request.arrayBuffer());
      return send("POST", "/results/report-emails", { token, body, type: request.headers.get("content-type") });
    };
    const refused = await emailReport(["a@example.com", "b@example.com", "c@example.com"]);
    expect([refused.statusCode, refused.json()]).toEqual([429, { error: LIMIT_REACHED }]);
    expect(emails).toEqual([]);
    expect((await emailReport(["a@example.com", "b@example.com"])).statusCode).toBe(201);
    expect((await emailReport(["a@example.com"])).statusCode).toBe(429);
  });

  test("for a portal invite", async () => {
    const calls = database({ "/rest/v1/dc_clients": [200, [{ email: "a@acme.co", is_active: true }]] });
    countEmails(organisationId, DAILY_EMAIL_LIMIT - 1);
    const invite = () => send("POST", `/clients/${ROW}/invite`, { token, body: { redirect_to: HOME } });
    expect((await invite()).statusCode).toBe(200);
    const answer = await invite();
    expect([answer.statusCode, answer.json()]).toEqual([429, { error: LIMIT_REACHED }]);
    expect(calls.filter((call) => call.path.startsWith("/auth"))).toHaveLength(1);
  });
});
