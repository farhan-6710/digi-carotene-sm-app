import { Link } from "react-router";

import { AUDIT_ENTITY_OPTIONS } from "@/features/settings/constants/auditLog";
import type { AuditLogRowProps } from "@/features/settings/types/components";
import {
  auditActionLabel,
  auditEntityPath,
  formatAuditValue,
  formatIstDateTime,
  isChangeRow,
} from "@/features/settings/utils/auditLogUtils";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";

export function AuditLogRow({ entry, lookups, entityName, showEntity = false }: AuditLogRowProps) {
  const actorName = entry.actor?.member_name ?? "System";
  const path = auditEntityPath(entry.entity_type, entry.entity_id);
  const entityLabel =
    AUDIT_ENTITY_OPTIONS.find((option) => option.value === entry.entity_type)?.label ??
    entry.entity_type;
  const format = (value: string | null) => formatAuditValue(entry.field, value, lookups);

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
                {entityLabel}: {entityName ?? "Deleted record"}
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
