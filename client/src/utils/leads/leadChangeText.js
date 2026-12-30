import { LEAD_DEAL_TYPE_LABELS } from "@/constants/leads/leadFormOptions";

const AUDIT_FIELD_LABELS = {
  created: "Created",
  deleted: "Deleted",
  restored: "Restored",
  purged: "Purged",
  stage: "Stage",
  owner: "Owner",
  source: "Source",
  expected_value_monthly: "Deal value",
  deal_type: "Deal type",
  website: "Website",
  phone: "Phone",
  email: "Email",
  converted: "Converted",
  merged: "Merged",
};

function displayValue(entry, value, helpers) {
  if (value === null || value === "") return "—";
  if (entry.field === "owner") return helpers.memberName(value);
  if (entry.field === "stage") return helpers.stageLabel(value);
  if (entry.field === "deal_type") return LEAD_DEAL_TYPE_LABELS[value] ?? value;
  return value;
}

// One readable line, e.g. "Owner: Ravi → Priya" or "Lead created"
export function formatAuditEntry(entry, helpers) {
  const label = AUDIT_FIELD_LABELS[entry.field] ?? entry.field;
  if (["created", "deleted", "restored", "purged"].includes(entry.field)) {
    return `Lead ${label.toLowerCase()}`;
  }
  if (entry.field === "converted") return "Converted to client";
  if (entry.field === "merged") return "Another lead was merged into this one";
  return `${label}: ${displayValue(entry, entry.old_value, helpers)} → ${displayValue(entry, entry.new_value, helpers)}`;
}
