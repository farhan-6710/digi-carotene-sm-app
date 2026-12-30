import { META_ADS_SOURCE } from "@/constants/leads/leadImport";
import { isValidEmail, toE164 } from "@/utils/crm/leadPhoneUtils";

export function titleCase(text) {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/(^|[\s\-'])(\p{L})/gu, (_, sep, letter) => sep + letter.toUpperCase());
}

// Meta exports phones as "p:+919876543210"; spreadsheets often drop the "+"
function cleanPhone(raw) {
  const value = raw.replace(/^p:/i, "").trim();
  return /^91\d{10}$/.test(value) ? `+${value}` : value;
}

function cell(raw, mapping, field) {
  const index = mapping[field];
  return index === null ? "" : (raw[index] ?? "").trim();
}

// One row of the file as the fields of a lead
export function toImportColumns(raw, mapping, lookup) {
  const get = (field) => cell(raw, mapping, field);
  const phone = cleanPhone(get("phone"));
  const campaign = get("campaign");
  const source = lookup.source.get(get("source").toLowerCase()) ?? (campaign ? META_ADS_SOURCE : null);
  const services = get("service")
    .split(/[,;|]/)
    .map((part) => lookup.service.get(part.trim().toLowerCase()))
    .filter((key) => Boolean(key));
  return {
    name: titleCase(get("name")),
    company: get("company") || null,
    email: get("email").toLowerCase() || null,
    phone: phone || null,
    phone_e164: toE164(phone),
    city: titleCase(get("city")) || null,
    source,
    campaign: campaign || null,
    industry: lookup.industry.get(get("industry").toLowerCase()) ?? null,
    service_interest: [...new Set(services)],
  };
}

// What is wrong with one row of the file. An empty list means it can be imported
export function importRowErrors(columns) {
  const errors = [];
  if (!columns.name) errors.push("Name is required");
  if (!columns.phone && !columns.email) errors.push("Phone or email is required");
  if (columns.phone && !columns.phone_e164) errors.push("Invalid phone number");
  if (columns.email && !isValidEmail(columns.email)) errors.push("Invalid email");
  return errors;
}
