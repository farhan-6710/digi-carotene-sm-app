import { parsePhoneNumberFromString, getCountries, getCountryCallingCode } from "libphonenumber-js";

export const DEFAULT_PHONE_COUNTRY = "IN";

// "98765 43210" → "+919876543210". Invalid or empty → null
export function toE164(phone) {
  const raw = phone?.trim() ?? "";
  if (!raw) return null;
  const parsed = parsePhoneNumberFromString(raw, DEFAULT_PHONE_COUNTRY);
  return parsed && parsed.isValid() ? parsed.number : null;
}

// Display: "+91 98765 43210". Falls back to the raw text
export function formatPhone(phone) {
  const raw = phone?.trim() ?? "";
  if (!raw) return "";
  const parsed = parsePhoneNumberFromString(raw, DEFAULT_PHONE_COUNTRY);
  return parsed ? parsed.formatInternational() : raw;
}

// wa.me needs digits only, no "+"
export function whatsAppUrl(phoneE164) {
  return `https://wa.me/${phoneE164.replace(/\D/g, "")}`;
}

// Sales Executive exports: "+91 98•••••210"
export function maskPhone(phone) {
  const raw = phone?.trim() ?? "";
  if (raw.length < 6) return raw ? "•••" : "";
  return `${raw.slice(0, 5)}•••••${raw.slice(-3)}`;
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

// Country picker options, "India (+91)", sorted by name
export function phoneCountryOptions() {
  return getCountries()
    .map((code) => ({
      value: code,
      label: `${regionNames.of(code) ?? code} (+${getCountryCallingCode(code)})`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

// Stored phone → country + national number for the form
export function splitPhone(raw) {
  const text = raw?.trim() ?? "";
  const parsed = text ? parsePhoneNumberFromString(text, DEFAULT_PHONE_COUNTRY) : undefined;
  if (!parsed) return { country: DEFAULT_PHONE_COUNTRY, national: text };
  return {
    country: parsed.country ?? DEFAULT_PHONE_COUNTRY,
    national: parsed.formatNational(),
  };
}
