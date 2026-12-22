import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js";

import { DEFAULT_PHONE_COUNTRY } from "@/utils/crm/leadPhoneUtils";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** Country picker options, "India (+91)", sorted by name. */
export function phoneCountryOptions() {
  return getCountries()
    .map((code) => ({
      value: code,
      label: `${regionNames.of(code) ?? code} (+${getCountryCallingCode(code)})`,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

/** Stored phone → country + national number for the form. */
export function splitPhone(raw) {
  const text = raw?.trim() ?? "";
  const parsed = text ? parsePhoneNumberFromString(text, DEFAULT_PHONE_COUNTRY) : undefined;
  if (!parsed) return { country: DEFAULT_PHONE_COUNTRY, national: text };
  return {
    country: parsed.country ?? DEFAULT_PHONE_COUNTRY,
    national: parsed.formatNational(),
  };
}
