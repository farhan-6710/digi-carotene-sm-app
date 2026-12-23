import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";

import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SALES_HISTORY_NOTES_LIMIT } from "@/constants/clients/clientAccount";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadHistory } from "@/services/crm/leadsService";
import { formatAuditTime } from "@/utils/settings/auditLogUtils";

// "Sales history" on the client page: the stages and notes of the lead the client came from
export function ClientSalesHistory({ lead }) {
  // Fetch the stages and notes of the lead
  const history = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SALES_HISTORY(lead.id),
    queryFn: () => fetchLeadHistory(lead.id),
  });
  const { stages, notes } = history.data ?? { stages: [], notes: [] };
  const hiddenNotes = notes.length - SALES_HISTORY_NOTES_LIMIT;

  return (
    <FadeIn as="section" className="raised-card">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-4 sm:px-5">
        <h2 className="section-title">Sales history</h2>
        <Link to={buildLeadDetailPath(lead.id)} className="font-semibold text-primary hover:underline">
          Open lead {lead.name}
        </Link>
      </div>

      {history.isPending ? <RowsSkeleton rows={2} className="px-4 sm:px-5" /> : null}
      {history.isError ? (
        <div className="p-4 sm:p-5">
          <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
        </div>
      ) : null}
      {history.data ? (
        <div className="space-y-5 px-4 py-4 sm:px-5">
          <div className="space-y-2">
            <h3 className="font-semibold">Stages</h3>
            {stages.length === 0 ? <p className="text-muted-foreground">No stage changes recorded.</p> : null}
            <ol className="space-y-3 sm:space-y-2">
              {stages.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <LeadStageLabel stage={entry.to_stage} />
                  <span className="text-muted-foreground">
                    {entry.changer?.member_name ?? "System"} ·{" "}
                    <span className="whitespace-nowrap">{formatAuditTime(entry.changed_at)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="space-y-2">
            <h3 className="font-semibold">Notes</h3>
            {notes.length === 0 ? <p className="text-muted-foreground">No notes on this lead.</p> : null}
            <ul className="space-y-3">
              {notes.slice(0, SALES_HISTORY_NOTES_LIMIT).map((note) => (
                <li key={note.id} className="rounded-md border bg-background px-3 py-2">
                  <p className="break-words whitespace-pre-wrap">{note.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {note.author?.member_name ?? "Unknown"} ·{" "}
                    <span className="whitespace-nowrap">{formatAuditTime(note.created_at)}</span>
                  </p>
                </li>
              ))}
            </ul>
            {hiddenNotes > 0 ? (
              <p className="text-xs text-muted-foreground">
                {hiddenNotes} older note{hiddenNotes === 1 ? "" : "s"} on the lead page.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </FadeIn>
  );
}
