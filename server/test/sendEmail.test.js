import nodemailer from "nodemailer";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { sendEmail } from "../lib/emails/sendEmail";
import { EMAIL_FROM, EMAIL_KEY, emailError, fakeEmail } from "./fakeEmail";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const EMAIL = { to: "asha@example.com", subject: "Hello", html: "<p>Hi</p>" };

let logged;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  const log = JSON.stringify(logged.mock.calls);
  expect(log).not.toContain(EMAIL_KEY);
  expect(log).not.toContain("asha@");
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

test("an email goes to Resend on the port that Render allows, with time limits", async () => {
  const emails = fakeEmail();
  await sendEmail(EMAIL);
  expect(nodemailer.createTransport).toHaveBeenCalledWith({
    host: "smtp.resend.com",
    port: 2465,
    secure: true,
    auth: { user: "resend", pass: EMAIL_KEY },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  expect(emails[0]).toMatchObject({ from: EMAIL_FROM, to: [{ address: "asha@example.com" }], subject: "Hello" });
});

test("a line break in a subject becomes a space, and an address is never split into two", async () => {
  const emails = fakeEmail();
  await sendEmail({ ...EMAIL, to: ["a@x.co,b@y.co"], subject: "Hi\r\nBcc: other@x.co" });
  expect(emails[0].subject).toBe("Hi Bcc: other@x.co");
  expect(emails[0].to).toEqual([{ name: "", address: "a@x.co,b@y.co" }]);
});

test.each(["RESEND_API_KEY", "EMAIL_FROM"])("without %s an admin reads what to set, and nothing is sent", async (name) => {
  const emails = fakeEmail();
  vi.stubEnv(name, "");
  await expect(sendEmail(EMAIL)).rejects.toMatchObject({
    publicMessage: `Email is not set up on the server yet. An admin needs to set ${name}.`,
  });
  expect(emails).toEqual([]);
});

test.each([
  ["EMESSAGE", "450 You have reached your daily email sending quota", "The limit of our email service is reached. Try again later, or tomorrow when it still fails."],
  ["EENVELOPE", "429 Too many requests", "The limit of our email service is reached. Try again later, or tomorrow when it still fails."],
  ["EAUTH", "535 Authentication failed", "The email service refused our key. An admin needs to check RESEND_API_KEY."],
  ["ETIMEDOUT", undefined, "Could not reach the email service. Try again in a moment."],
  ["EENVELOPE", "550 Invalid from field", "The email service did not accept the email. Check the addresses, or ask an admin to check EMAIL_FROM."],
])("%s %s has a text for people", async (code, response, publicMessage) => {
  fakeEmail(() => {
    throw emailError(code, response);
  });
  await expect(sendEmail(EMAIL)).rejects.toMatchObject({ status: 400, publicMessage });
});

test("an address that was refused while the others got the email is named", async () => {
  fakeEmail(() => ({ rejected: ["b@y.co"] }));
  await expect(sendEmail({ ...EMAIL, to: ["a@x.co", "b@y.co"] })).rejects.toMatchObject({
    publicMessage: "The email went out, but not to b@y.co. Check that address.",
  });
});
