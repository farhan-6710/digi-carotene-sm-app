import { AUDIT_FIELD_LABELS } from "@/features/crm/constants/auditLog";
import { LEAD_DEAL_TYPE_LABELS } from "@/features/crm/constants/leadFormOptions";
import type { AuditLogEntry, LeadStage } from "@/features/crm/types/types";
import type { CrmLabelHelpers } from "@/features/crm/types/leadFlowTypes";

function displayValue(entry: AuditLogEntry, value: string | null, helpers: CrmLabelHelpers): string {
  if (value === null || value === "") return "—";
  if (entry.field === "owner") return helpers.memberName(value);
  if (entry.field === "stage") return helpers.stageLabel(value as LeadStage);
  if (entry.field === "deal_type") return LEAD_DEAL_TYPE_LABELS[value] ?? value;
  return value;
}

/** One readable line, e.g. "Owner: Ravi → Priya" or "Lead created". */
export function formatAuditEntry(entry: AuditLogEntry, helpers: CrmLabelHelpers): string {
  const label = AUDIT_FIELD_LABELS[entry.field] ?? entry.field;
  if (["created", "deleted", "restored", "purged"].includes(entry.field)) {
    return `Lead ${label.toLowerCase()}`;
  }
  if (entry.field === "converted") return "Converted to client";
  if (entry.field === "merged") return "Another lead was merged into this one";
  return `${label}: ${displayValue(entry, entry.old_value, helpers)} → ${displayValue(entry, entry.new_value, helpers)}`;
}
