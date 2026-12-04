import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

export const DEFAULT_PHONE_COUNTRY: CountryCode = "IN";

/** "98765 43210" → "+919876543210". Invalid or empty → null. */
export function toE164(
  phone: string | null | undefined,
  country: CountryCode = DEFAULT_PHONE_COUNTRY,
): string | null {
  const raw = phone?.trim() ?? "";
  if (!raw) return null;
  const parsed = parsePhoneNumberFromString(raw, country);
  return parsed && parsed.isValid() ? parsed.number : null;
}

export function isValidPhone(
  phone: string,
  country: CountryCode = DEFAULT_PHONE_COUNTRY,
): boolean {
  return isValidPhoneNumber(phone.trim(), country);
}

/** Display: "+91 98765 43210". Falls back to the raw text. */
export function formatPhone(phone: string | null | undefined): string {
  const raw = phone?.trim() ?? "";
  if (!raw) return "";
  const parsed = parsePhoneNumberFromString(raw, DEFAULT_PHONE_COUNTRY);
  return parsed ? parsed.formatInternational() : raw;
}

/** wa.me needs digits only, no "+". */
export function whatsAppUrl(phoneE164: string): string {
  return `https://wa.me/${phoneE164.replace(/\D/g, "")}`;
}

/** Sales Executive exports: "+91 98•••••210". */
export function maskPhone(phone: string | null | undefined): string {
  const raw = phone?.trim() ?? "";
  if (raw.length < 6) return raw ? "•••" : "";
  return `${raw.slice(0, 5)}•••••${raw.slice(-3)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
