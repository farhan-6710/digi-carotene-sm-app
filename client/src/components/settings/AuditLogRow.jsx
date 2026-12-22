import { Link } from "react-router";

import { AUDIT_ENTITY_OPTIONS } from "@/constants/settings/auditLog";
import {
  auditActionLabel,
  auditEntityPath,
  formatAuditValue,
  formatIstDateTime,
  isChangeRow,
} from "@/utils/settings/auditLogUtils";
import { MemberInitialsAvatar } from "@/components/shared/MemberInitialsAvatar";

// One change: who made it, what changed and when. showEntity: also name the lead or client
export function AuditLogRow({ entry, lookups, showEntity = false }) {
  const actorName = entry.actor?.member_name ?? "System";
  const path = auditEntityPath(entry.entity_type, entry.entity_id);
  const entityLabel =
    AUDIT_ENTITY_OPTIONS.find((option) => option.value === entry.entity_type)?.label ??
    entry.entity_type;
  const format = (value) => formatAuditValue(entry.field, value, lookups);

  return (
    <li className="flex gap-3 py-3">
      <MemberInitialsAvatar name={actorName} />
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium text-foreground">{actorName}</span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {auditActionLabel(entry.field)}
          </span>
          {showEntity ? (
            path ? (
              <Link to={path} className="text-primary hover:underline">
                {entityLabel}: {entry.entity_name ?? "Deleted record"}
              </Link>
            ) : (
              <span className="text-muted-foreground">{entityLabel}</span>
            )
          ) : null}
        </p>
        <p className="break-words text-muted-foreground">
          {isChangeRow(entry.field) ? (
            <>
              <span className="line-through decoration-muted-foreground/50">
                {format(entry.old_value)}
              </span>
              {" → "}
              <span className="text-foreground">{format(entry.new_value)}</span>
            </>
          ) : (
            format(entry.new_value ?? entry.old_value)
          )}
        </p>
        <p className="text-xs text-muted-foreground">{formatIstDateTime(entry.created_at)}</p>
      </div>
    </li>
  );
}
