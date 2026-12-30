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

// Finds the key of a source, industry or service by its key or label, whatever the capitals
export function buildPicklistLookup(items) {
  const lookup = { source: new Map(), industry: new Map(), service: new Map() };
  for (const item of items) {
    if (item.type !== "source" && item.type !== "industry" && item.type !== "service") continue;
    lookup[item.type].set(item.key.toLowerCase(), item.key);
    lookup[item.type].set(item.label.toLowerCase(), item.key);
  }
  return lookup;
}

// File rows → validated import rows. Duplicates match phone (E.164) first, then email, against `existing` leads, then
// against earlier rows of the same file ("file")
export function buildImportRows(dataRows, mapping, lookup, existing) {
  const byPhone = new Map();
  const byEmail = new Map();
  for (const lead of existing) {
    if (lead.phone_e164) byPhone.set(lead.phone_e164, lead.id);
    if (lead.email) byEmail.set(lead.email.toLowerCase(), lead.id);
  }
  const seen = new Set();

  return dataRows.map((raw, index) => {
    const columns = toImportColumns(raw, mapping, lookup);
    const errors = importRowErrors(columns);
    const keys = [columns.phone_e164, columns.email].filter((key) => Boolean(key));
    const existingId =
      (columns.phone_e164 && byPhone.get(columns.phone_e164)) ||
      (columns.email && byEmail.get(columns.email)) ||
      null;
    const inFile = keys.some((key) => seen.has(key));
    if (errors.length === 0) keys.forEach((key) => seen.add(key));
    return {
      rowNumber: index + 2,
      raw,
      columns,
      errors,
      duplicateOf: existingId ?? (inFile ? "file" : null),
    };
  });
}

