import { LEAD_MERGE_FIELDS } from "@/constants/leads/leadMergeFields";

const MAX_MATCHES = 8;

// The chosen value of each field, for the lead that stays. picked: { phone: "other" } takes the other lead's phone
export function buildMergeFields(lead, other, picked) {
  const chosen = LEAD_MERGE_FIELDS.map((field) => [field, (picked[field] === "other" ? other : lead)[field]]);
  return Object.fromEntries(chosen);
}

// The first leads whose name or company has the search text. A converted lead can't be merged away
export function findMergeableLeads(leads, leadId, search) {
  const text = search.trim().toLowerCase();
  return leads
    .filter((lead) => lead.id !== leadId && !lead.converted_client_id)
    .filter((lead) => `${lead.name}\n${lead.company ?? ""}`.toLowerCase().includes(text))
    .slice(0, MAX_MATCHES);
}
