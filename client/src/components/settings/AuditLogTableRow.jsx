import { Link } from "react-router";

import { AuditChange } from "@/components/settings/AuditChange";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { AUDIT_ENTITY_OPTIONS, AUDIT_LOG_TABLE } from "@/constants/settings/auditLog";
import { cn } from "@/lib/utils";
import { auditActionLabel, auditEntityPath, formatAuditTime } from "@/utils/settings/auditLogText";

// One change in the audit log: who, on which lead or client, what and when
export function AuditLogTableRow({ entry, lookups }) {
  const path = auditEntityPath(entry.entity_type, entry.entity_id);
  const entityLabel = AUDIT_ENTITY_OPTIONS.find((option) => option.value === entry.entity_type)?.label ?? entry.entity_type;

  return (
    <DataTableRow className={cn("items-start", AUDIT_LOG_TABLE.gridClass)}>
      <p className="font-semibold">{entry.actor?.member_name ?? "System"}</p>
      <div>
        {path && entry.entity_name ? (
          <Link to={path} className="block text-primary hover:underline [overflow-wrap:anywhere]">
            {entry.entity_name}
          </Link>
        ) : null}
        {/* It has no page any more */}
        {path && !entry.entity_name ? <span className="block">Deleted record</span> : null}
        <span className={path ? "block text-xs text-muted-foreground" : undefined}>{entityLabel}</span>
      </div>
      <div className="[overflow-wrap:anywhere]">
        <span className="block text-xs text-muted-foreground">{auditActionLabel(entry.field)}</span>
        <AuditChange entry={entry} lookups={lookups} />
      </div>
      {/* On a phone the time has a row of its own */}
      <p className="text-muted-foreground max-md:basis-full!">{formatAuditTime(entry.created_at)}</p>
    </DataTableRow>
  );
}
