import {
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";

import { DEFAULT_PHONE_COUNTRY } from "@/features/crm/utils/leadPhoneUtils";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** Country picker options, "India (+91)", sorted by name. */
export function phoneCountryOptions(): { value: CountryCode; label: string }[] {
  return getCountries()
    .map((code) => ({
      value: code,
      label: `${regionNames.of(code) ?? code} (+${getCountryCallingCode(code)})`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Stored phone → country + national number for the form. */
export function splitPhone(raw: string | null | undefined): { country: CountryCode; national: string } {
  const text = raw?.trim() ?? "";
  const parsed = text ? parsePhoneNumberFromString(text, DEFAULT_PHONE_COUNTRY) : undefined;
  if (!parsed) return { country: DEFAULT_PHONE_COUNTRY, national: text };
  return {
    country: parsed.country ?? DEFAULT_PHONE_COUNTRY,
    national: parsed.formatNational(),
  };
}

/** Form country + national number → "+91 98765 43210" (raw text if it cannot be parsed). */
export function joinPhone(country: CountryCode, national: string): string | null {
  const text = national.trim();
  if (!text) return null;
  const parsed = parsePhoneNumberFromString(text, country);
  return parsed ? parsed.formatInternational() : text;
}
