import { AuditChange } from "@/components/settings/AuditChange";
import { auditActionLabel, formatAuditTime } from "@/utils/settings/auditLogUtils";
import { PersonAvatar } from "@/components/shared/PersonAvatar";

// One change in the history of a lead or client: who made it, what changed and when
export function AuditLogRow({ entry, lookups }) {
  const actorName = entry.actor?.member_name ?? "System";

  return (
    <li className="flex gap-3 py-3">
      <PersonAvatar name={actorName} />
      <div className="min-w-0 flex-1 space-y-1 text-sm">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-medium text-foreground">{actorName}</span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {auditActionLabel(entry.field)}
          </span>
        </p>
        <p className="break-words text-muted-foreground">
          <AuditChange entry={entry} lookups={lookups} />
        </p>
        <p className="text-xs text-muted-foreground">{formatAuditTime(entry.created_at)}</p>
      </div>
    </li>
  );
}
