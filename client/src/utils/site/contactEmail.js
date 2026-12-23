import { companyContact } from "@/constants/shared/companyContact";

// The link that opens the visitor's email app with the message of the contact form filled in
export function buildContactEmailHref({ name, email, subject, message }) {
  const body = [`Name: ${name.trim()}`, `Email: ${email.trim()}`, "", message.trim()].join("\n");
  return `${companyContact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
