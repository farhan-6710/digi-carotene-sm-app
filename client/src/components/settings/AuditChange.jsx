import { formatAuditValue, isChangeRow } from "@/utils/settings/auditLogText";

// The old and the new value of a change, or the name of what was created or deleted
export function AuditChange({ entry, lookups }) {
  const format = (value) => formatAuditValue(entry.field, value, lookups);
  if (!isChangeRow(entry.field)) return format(entry.new_value ?? entry.old_value);

  // A bulk action holds how many leads it changed, such as "3 of 3", and the new value if it has one
  if (entry.entity_type === "lead_bulk") {
    return `${entry.old_value} leads${entry.new_value ? ` → ${format(entry.new_value)}` : ""}`;
  }

  return (
    <>
      <span className="text-muted-foreground line-through">{format(entry.old_value)}</span>
      {" → "}
      <span className="text-foreground">{format(entry.new_value)}</span>
    </>
  );
}
