import { isFilled } from "./isFilled";

// Text without spaces around it. Empty text is saved as null
export function cleanText(value) {
  return isFilled(value) ? value.trim() : null;
}

// Emails are saved in lower case
export function cleanEmail(value) {
  return cleanText(value)?.toLowerCase() ?? null;
}
