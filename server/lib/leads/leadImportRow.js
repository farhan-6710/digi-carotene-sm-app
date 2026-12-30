import { isId } from "../checkId";
import { cleanEmail, cleanText } from "../cleanText";
import { isFilled } from "../isFilled";
import { isEmail, toPhoneE164 } from "../leadContact";

// Why this row of a file can't be saved, or null when it can. The browser shows the same texts before the import
export function findRowProblem(row) {
  const { name, phone, email, service_interest, lead_id } = row;
  const problems = [];
  if (!isFilled(name)) problems.push("Name is required");
  if (!isFilled(phone) && !isFilled(email)) problems.push("Phone or email is required");
  if (isFilled(phone) && !toPhoneE164(phone)) problems.push("Invalid phone number");
  if (isFilled(email) && !isEmail(email)) problems.push("Invalid email");
  if (!Array.isArray(service_interest) || !service_interest.every(isFilled)) problems.push("Invalid service interest");
  if (lead_id != null && !isId(lead_id)) problems.push("Invalid lead");
  return problems.length ? problems.join("; ") : null;
}

// The columns that a file can fill. It never sends an owner: the assignment rules in the database pick one
function toRowColumns(row) {
  return {
    name: row.name.trim(),
    company: cleanText(row.company),
    email: cleanEmail(row.email),
    phone: cleanText(row.phone),
    phone_e164: isFilled(row.phone) ? toPhoneE164(row.phone) : null,
    city: cleanText(row.city),
    source: cleanText(row.source),
    campaign: cleanText(row.campaign),
    industry: cleanText(row.industry),
    service_interest: row.service_interest,
  };
}

// A new lead from a row
export const toNewLead = (row) => ({ ...toRowColumns(row), stage: "new" });

// The changes for a lead that is already there: only what the file has a value for
export function toLeadChanges(row) {
  return Object.fromEntries(Object.entries(toRowColumns(row)).filter(([, value]) => value?.length));
}
