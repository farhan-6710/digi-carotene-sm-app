import { isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js";

const DEFAULT_COUNTRY = "IN";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// True for text that looks like an email address
export const isEmail = (value) => EMAIL_PATTERN.test(value.trim());

// The number behind a phone text such as "98765 43210", or null when it is not a real number.
// The country counts only for a number without its "+" code
function parsePhone(phone, country = DEFAULT_COUNTRY) {
  if (!isSupportedCountry(country)) return null;
  const number = parsePhoneNumberFromString(phone.trim(), country);
  return number?.isValid() ? number : null;
}

// How we compare phone numbers: "+919876543210". Null when it is not a real number
export const toPhoneE164 = (phone, country) => parsePhone(phone, country)?.number ?? null;

// How we show and save a phone number: "+91 98765 43210". Null when it is not a real number
export const toPhoneText = (phone, country) => parsePhone(phone, country)?.formatInternational() ?? null;
