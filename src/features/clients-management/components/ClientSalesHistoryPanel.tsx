import { Link } from "react-router";

import { SALES_HISTORY_NOTES_LIMIT } from "@/features/clients-management/constants/clientAccount";
import { useClientSalesHistory } from "@/features/clients-management/hooks/useClientSalesHistory";
import type { ClientSalesHistoryPanelProps } from "@/features/clients-management/types/components";
import { LeadStageBadge } from "@/features/crm/components/LeadStageBadge";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { formatIstDateTime } from "@/features/settings/utils/auditLogUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { TableLoadingState } from "@/shared/components/LoadingSpinner";

/** Read-only "Sales history" of the source lead (E3-S2). */
export function ClientSalesHistoryPanel({ lead }: ClientSalesHistoryPanelProps) {
  const history = useClientSalesHistory(lead.id);
  const notes = history.notes.slice(0, SALES_HISTORY_NOTES_LIMIT);
  const hiddenNotes = history.notes.length - notes.length;

  return (
    <section className="rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-5">
        <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Sales history
        </p>
        <Link to={buildLeadDetailPath(lead.id)} className="text-sm text-primary hover:underline">
          Open lead {lead.name}
        </Link>
      </div>

      <div className="space-y-6 px-6 py-5">
        {history.isLoading ? <TableLoadingState minHeight={120} /> : null}
        {!history.isLoading && history.error ? (
          <ErrorBanner message={history.error} onRetry={() => void history.reload()} />
        ) : null}
        {!history.isLoading && !history.error ? (
          <>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Stage history</h3>
              {history.stages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No stage changes recorded.</p>
              ) : (
                <ol className="space-y-2">
                  {history.stages.map((entry) => (
                    <li key={entry.id} className="flex flex-wrap items-center gap-2 text-sm">
                      <LeadStageBadge stage={entry.to_stage} />
                      <span className="text-muted-foreground">
                        {entry.changer?.member_name ?? "System"} ·{" "}
                        {formatIstDateTime(entry.changed_at)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Notes</h3>
              {notes.length === 0 ? (
                <p className="text-sm text-muted-foreground">No notes on this lead.</p>
              ) : (
                <ul className="space-y-3">
                  {notes.map((note) => (
                    <li key={note.id} className="rounded-lg bg-muted/40 px-3 py-2 text-sm">
                      <p className="whitespace-pre-wrap break-words">{note.body}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {note.author?.member_name ?? "Unknown"} · {formatIstDateTime(note.created_at)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              {hiddenNotes > 0 ? (
                <p className="text-xs text-muted-foreground">
                  {hiddenNotes} older note{hiddenNotes === 1 ? "" : "s"} on the lead page.
                </p>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
