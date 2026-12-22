import nodemailer from "nodemailer";
import { vi } from "vitest";

export const EMAIL_KEY = "resend-secret";
export const EMAIL_FROM = "Digi Carotene <hello@example.com>";

// Stands in for Resend and returns the emails it got. The test file itself needs vi.mock("nodemailer"), so nothing can
// ever be sent. `answer` gets each email and can throw, as the mail server does
export function fakeEmail(answer = () => ({ rejected: [] })) {
  vi.stubEnv("RESEND_API_KEY", EMAIL_KEY);
  vi.stubEnv("EMAIL_FROM", EMAIL_FROM);
  const emails = [];
  nodemailer.createTransport.mockReset().mockReturnValue({
    sendMail: async (email) => {
      emails.push(email);
      return answer(email);
    },
  });
  return emails;
}

// An error as Nodemailer throws it. Its message can hold addresses and what the mail server said
export const emailError = (code, response) =>
  Object.assign(new Error(`${response} asha@example.com ${EMAIL_KEY}`), { code, response, responseCode: response ? 550 : undefined });
