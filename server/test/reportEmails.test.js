import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { EMAIL_KEY, emailError, fakeEmail } from "./fakeEmail";
import { memberWith } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const ADDRESS = "/results/report-emails";
const TEAM = { "/rest/v1/dc_profiles": [200, { team_members: memberWith("m1", "Editor/Designer") }] };
const NOT_TEAM = { "/rest/v1/dc_profiles": [200, { team_members: memberWith("m1", "Sales Manager") }] };
const MB = 1024 * 1024;
const REPORT = {
  to: ["asha@example.com"],
  from_date: "2026-03-01",
  to_date: "2026-03-31",
  account_count: 2,
  pdf: new File(["%PDF-1.3 report"], "evil.exe", { type: "application/x-msdownload" }),
};

// Each test is another user, because the emails are counted per user
let token;
let logged;

// Send the form as a browser does
async function emailReport(change, options = {}) {
  const { to, ...fields } = { ...REPORT, ...change };
  const form = new FormData();
  to.forEach((email) => form.append("to", email));
  Object.entries(fields).forEach(([name, value]) => value !== undefined && form.append(name, value));
  const request = new Response(form);
  const body = Buffer.from(await request.arrayBuffer());
  return send("POST", ADDRESS, { token, body, type: request.headers.get("content-type"), ...options });
}

beforeEach(async () => {
  token = await makeToken({ userId: randomUUID() });
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  expect(JSON.stringify(logged.mock.calls)).not.toMatch(new RegExp(`${EMAIL_KEY}|@example.com`));
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("who may email a report", () => {
  test("nobody without a login, also when the form is far too large", async () => {
    const emails = fakeEmail();
    fakeSupabase(TEAM);
    expect((await emailReport({}, { token: undefined })).statusCode).toBe(401);
    const large = await emailReport({ pdf: new Blob([Buffer.alloc(8 * MB)]) }, { token: undefined });
    expect(large.statusCode).toBe(401);
    expect(emails).toEqual([]);
  });

  test("not sales, a client or someone without access", async () => {
    const emails = fakeEmail();
    fakeSupabase(NOT_TEAM);
    const answer = await emailReport();
    expect(answer.statusCode).toBe(403);
    expect(answer.json()).toEqual({ error: "You don't have permission to do that." });
    expect(emails).toEqual([]);
  });
});

test("the report goes out as one email, with the PDF under our own name and type", async () => {
  const emails = fakeEmail();
  fakeSupabase(TEAM);
  const answer = await emailReport({ to: [" Asha@Example.com", "ravi@example.com", "asha@example.com "] });
  expect(answer.statusCode).toBe(201);
  expect(answer.json()).toEqual({ success: true });
  expect(emails).toHaveLength(1);
  expect(emails[0].to.map(({ address }) => address)).toEqual(["asha@example.com", "ravi@example.com"]);
  expect(emails[0].subject).toBe("Sunrise & Co Media Growth Report — 1 Mar 2026 – 31 Mar 2026");
  expect(emails[0].html).toContain("Sent by Sunrise &amp; Co Media Team Portal.");
  expect(emails[0].html).not.toContain("Digi Carotene");
  expect(emails[0].html).toContain("<strong>Period:</strong> 1 Mar 2026 – 31 Mar 2026");
  expect(emails[0].html).toContain("<strong>Accounts:</strong> 2");
  expect(emails[0].attachments).toEqual([
    { filename: "growth-report.pdf", content: Buffer.from("%PDF-1.3 report"), contentType: "application/pdf" },
  ]);
});

const tenPeople = Array.from({ length: 10 }, (_, index) => `person${index}@example.com`);

test("ten addresses are fine", async () => {
  fakeEmail();
  fakeSupabase(TEAM);
  expect((await emailReport({ to: tenPeople })).statusCode).toBe(201);
});

const NOT_A_PDF = "The report is not a PDF. Generate it again.";
const BAD_PERIOD = "The period of the report is not valid.";
const BAD_COUNT = "The number of accounts is not valid.";
test.each([
  ["no address", { to: [] }, "Add at least one email."],
  ["a wrong address", { to: ["asha@example.com", "ravi@"] }, '"ravi@" is not a valid email address.'],
  ["two addresses in one", { to: ["a@example.com,b@example.com"] }, '"a@example.com,b@example.com" is not a valid email address.'],
  ["a name before an address", { to: ["x<y@example.com"] }, '"x<y@example.com" is not a valid email address.'],
  ["a line break in an address", { to: ["a@example.com\nbcc:b@example.com"] }, /is not a valid email address\.$/],
  ["eleven addresses", { to: [...tenPeople, "asha@example.com"] }, "You can send to at most 10 emails."],
  ["a period that is text", { from_date: "<b>March</b>" }, BAD_PERIOD],
  ["a day that does not exist", { to_date: "2026-02-31" }, BAD_PERIOD],
  ["a period that ends before it starts", { to_date: "2026-02-01" }, BAD_PERIOD],
  ["a count that is text", { account_count: "<b>2</b>" }, BAD_COUNT],
  ["no accounts", { account_count: 0 }, BAD_COUNT],
  ["no file", { pdf: undefined }, NOT_A_PDF],
  ["text instead of a file", { pdf: "%PDF-1.3" }, NOT_A_PDF],
  ["a file that only says it is a PDF", { pdf: new File(["<html>"], "report.pdf", { type: "application/pdf" }) }, NOT_A_PDF],
])("%s is refused and nothing is sent", async (_what, change, error) => {
  const emails = fakeEmail();
  fakeSupabase(TEAM);
  const answer = await emailReport(change);
  expect(answer.statusCode).toBe(400);
  expect(answer.json().error).toMatch(error);
  expect(emails).toEqual([]);
});

test("a body that is not a form is refused", async () => {
  fakeSupabase(TEAM);
  for (const options of [{ body: { to: ["a@example.com"] } }, { body: "x", type: "multipart/form-data; boundary=a" }]) {
    const answer = await send("POST", ADDRESS, { token, ...options });
    expect(answer.statusCode).toBe(400);
    expect(answer.json()).toEqual({ error: "The request is not valid." });
  }
});

test("5 MB is the maximum, and the message says so, also when the form is too large to read", async () => {
  const emails = fakeEmail();
  fakeSupabase(TEAM);
  const pdfOf = (bytes) => new Blob(["%PDF-", Buffer.alloc(bytes - 5)]);
  expect((await emailReport({ pdf: pdfOf(5 * MB) })).statusCode).toBe(201);
  for (const bytes of [5 * MB + 1, 8 * MB]) {
    const answer = await emailReport({ pdf: pdfOf(bytes) });
    expect(answer.statusCode).toBe(413);
    expect(answer.json()).toEqual({ error: "The PDF is too large to email. It can be up to 5 MB." });
  }
  expect(emails).toHaveLength(1);
});

test("the larger limit is only for this address", async () => {
  fakeSupabase(TEAM);
  const answer = await send("POST", "/results/benchmarks", { token, body: { text: "x".repeat(2 * MB) } });
  expect(answer.statusCode).toBe(413);
});

test("a failed email is a message for people, without what the mail server said", async () => {
  fakeEmail(() => {
    throw emailError("ETIMEDOUT");
  });
  fakeSupabase(TEAM);
  const answer = await emailReport();
  expect(answer.statusCode).toBe(400);
  expect(answer.json()).toEqual({ error: "Could not reach the email service. Try again in a moment." });
});

test("without a key an admin reads what to set", async () => {
  fakeSupabase(TEAM);
  expect((await emailReport()).json().error).toContain("An admin needs to set RESEND_API_KEY.");
});

test("after 20 reports in 15 minutes the next one waits, and another person can still send", async () => {
  const emails = fakeEmail();
  fakeSupabase(TEAM);
  for (let count = 0; count < 20; count += 1) await emailReport();
  expect((await emailReport()).statusCode).toBe(429);
  expect(emails).toHaveLength(20);
  expect((await emailReport({}, { token: await makeToken({ userId: randomUUID() }) })).statusCode).toBe(201);
});
