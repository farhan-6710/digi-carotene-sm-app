import nodemailer from "nodemailer";

import { countEmails } from "./emails/dailyEmailLimit";
import { getKey, providerError } from "./providerError";

// So a dead connection does not hold a request for minutes
const TIME_LIMITS = { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 };
const NO_CONNECTION = ["ECONNECTION", "ETIMEDOUT", "ESOCKET", "EDNS", "ETLS"];

const HTML_REPLACEMENTS = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// Text that someone typed, made safe for the HTML of an email
export const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (character) => HTML_REPLACEMENTS[character]);

// The text for people of an error of the mail server. isNoConnection: another email would only wait as long again
function toPublicError({ code, response = "" }) {
  if (/limit|quota|too many/i.test(response)) {
    return providerError("The limit of our email service is reached. Try again later, or tomorrow when it still fails.");
  }
  if (code === "EAUTH") {
    return providerError("The email service refused our key. An admin needs to check RESEND_API_KEY.");
  }
  if (NO_CONNECTION.includes(code)) {
    const error = providerError("Could not reach the email service. Try again in a moment.");
    return Object.assign(error, { isNoConnection: true });
  }
  return providerError("The email service did not accept the email. Check the addresses, or ask an admin to check EMAIL_FROM.");
}

// Send one email through Resend. `to` is one address or a list, and everyone in a list sees the others.
// Each address counts for the daily limit of the organisation that sends it.
// Port 2465, because Render blocks 465 and 587 on free servers
export async function sendEmail({ organisationId, to, subject, html, attachments }) {
  const connection = nodemailer.createTransport({
    host: "smtp.resend.com",
    port: 2465,
    secure: true,
    auth: { user: "resend", pass: getKey("Email", "RESEND_API_KEY") },
    ...TIME_LIMITS,
  });
  const email = {
    from: getKey("Email", "EMAIL_FROM"),
    to: [to].flat().map((address) => ({ name: "", address })), // as an object, "a@b.co, c@d.co" can't become two people
    subject: subject.replace(/\s+/g, " "), // a line break could add a header
    html,
    attachments,
  };
  countEmails(organisationId, email.to.length);

  let answer;
  try {
    answer = await connection.sendMail(email);
  } catch (error) {
    // Only the codes: the message can hold addresses
    console.error(`An email was not sent: ${error.code} ${error.responseCode ?? ""}`);
    throw toPublicError(error);
  }
  if (answer.rejected?.length) {
    throw providerError(`The email went out, but not to ${answer.rejected.join(", ")}. Check that address.`);
  }
}
