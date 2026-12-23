import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { SALES_HISTORY_NOTES_LIMIT } from "@/constants/clients/clientAccount";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadHistory } from "@/services/crm/leadsService";
import { LeadStageBadge } from "@/components/crm/LeadStageBadge";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { formatIstDateTime } from "@/utils/settings/auditLogUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

// "Sales history" on the client page: the activities of the lead the client came from
export function ClientSalesHistoryPanel({ lead }) {
  // Fetch the stages and notes of the lead
  const history = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SALES_HISTORY(lead.id),
    queryFn: () => fetchLeadHistory(lead.id),
  });
  const { stages, notes: allNotes } = history.data ?? { stages: [], notes: [] };
  const notes = allNotes.slice(0, SALES_HISTORY_NOTES_LIMIT);
  const hiddenNotes = allNotes.length - notes.length;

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
        {history.isPending ? <RowsSkeleton rows={2} className="px-6" /> : null}
        {history.isError ? (
          <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
        ) : null}
        {history.data ? (
          <>
            <div className="space-y-2">
              <h3 className="text-sm font-semibold">Stage history</h3>
              {stages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No stage changes recorded.</p>
              ) : (
                <ol className="space-y-2">
                  {stages.map((entry) => (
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
