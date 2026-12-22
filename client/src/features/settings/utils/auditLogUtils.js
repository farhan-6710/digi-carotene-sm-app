import { LEAD_DEAL_TYPE_LABELS } from "@/features/crm/constants/leadFormOptions";
import { BUSINESS_TIMEZONE } from "@/features/crm/constants/leadOutcomes";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { CLIENT_LIFECYCLE_LABELS } from "@/features/clients-management/constants/clientAccount";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { AUDIT_ACTION_LABELS } from "@/features/settings/constants/auditLog";

const istDateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: BUSINESS_TIMEZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatIstDateTime(iso) {
  return `${istDateTime.format(new Date(iso))} IST`;
}

export function formatRupees(value) {
  if (value === null || value === "") return "—";
  const amount = Number(value);
  return Number.isFinite(amount) ? rupees.format(amount) : String(value);
}

export function auditActionLabel(field) {
  return AUDIT_ACTION_LABELS[field] ?? field.replace(/_/g, " ");
}

/** Turns a stored audit value (ids, keys, numbers) into readable text. */
export function formatAuditValue(field, value, lookups) {
  if (value === null || value === "") return "—";
  if (field === "owner") return lookups.memberName(value) ?? "Unknown member";
  if (field === "stage") return lookups.stageLabel(value);
  if (field === "source") return lookups.sourceLabel(value);
  if (field === "expected_value_monthly" || field === "retainer_monthly") {
    return formatRupees(value);
  }
  if (field === "deal_type") return LEAD_DEAL_TYPE_LABELS[value] ?? value;
  if (field === "lifecycle") {
    return CLIENT_LIFECYCLE_LABELS[value] ?? value;
  }
  return value;
}

/** Create/delete rows carry the record name, not a before → after change. */
export function isChangeRow(field) {
  return !["created", "deleted", "restored", "purged"].includes(field);
}

export function auditEntityPath(entityType, entityId) {
  if (!entityId) return null;
  if (entityType === "lead") return buildLeadDetailPath(entityId);
  if (entityType === "client") return buildClientDetailPath(entityId);
  return null;
}
