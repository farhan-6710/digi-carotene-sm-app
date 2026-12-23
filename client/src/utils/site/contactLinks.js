import { companyContact } from "@/constants/shared/companyContact";

// The message of the contact form as text, ready to send or to copy
export function buildContactText({ name, topic, message }) {
  return [`Topic: ${topic}`, "", message.trim(), "", name.trim()].join("\n");
}

// The link that opens the visitor's email app with the message filled in
export function buildEmailHref(form) {
  const subject = `${form.topic} (${form.name.trim()})`;
  return `${companyContact.emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildContactText(form))}`;
}

// The link that opens WhatsApp with the message filled in
export function buildWhatsAppHref(form) {
  return `${companyContact.whatsAppHref}?text=${encodeURIComponent(buildContactText(form))}`;
}
