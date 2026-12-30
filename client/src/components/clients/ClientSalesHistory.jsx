import { useQuery } from "@tanstack/react-query";

import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SectionCard } from "@/components/shared/SectionCard";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadHistory } from "@/services/crm/leadsService";
import { formatAuditTime } from "@/utils/settings/auditLogText";

const SHOWN_NOTES = 5;

// The stages the lead went through, with who moved it and when
function StageList({ stages }) {
  return (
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
  );
}

// The newest notes on the lead
function NoteList({ notes }) {
  return (
    <ul aria-label="Notes" className="divide-y border-t">
      {notes.map((note) => (
        <li key={note.id} className="py-3">
          <p className="break-words whitespace-pre-wrap">{note.body}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {note.author?.member_name ?? "Unknown"} ·{" "}
            <span className="whitespace-nowrap">{formatAuditTime(note.created_at)}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}

// "Sales history" on the client page: the stages and notes of the lead the client came from
export function ClientSalesHistory({ lead }) {
  // Fetch the stages and notes of the lead
  const history = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SALES_HISTORY(lead.id),
    queryFn: () => fetchLeadHistory(lead.id),
  });
  const { stages, notes } = history.data ?? { stages: [], notes: [] };
  const hiddenNotes = notes.length - SHOWN_NOTES;
  const isEmpty = history.isSuccess && stages.length === 0 && notes.length === 0;

  return (
    <FadeIn>
      <SectionCard
        title="Sales history"
        description={isEmpty ? "No stage changes or notes on the lead they came from." : null}
        aside={<DashboardCardLink to={buildLeadDetailPath(lead.id)}>Open lead</DashboardCardLink>}
      >
        {isEmpty ? null : (
          <>
            {history.isPending ? <RowsSkeleton rows={2} /> : null}
            {history.isError ? (
              <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
            ) : null}
            {stages.length > 0 ? <StageList stages={stages} /> : null}
            {notes.length > 0 ? <NoteList notes={notes.slice(0, SHOWN_NOTES)} /> : null}
            {hiddenNotes > 0 ? (
              <p className="text-xs text-muted-foreground">
                {hiddenNotes} older note{hiddenNotes === 1 ? "" : "s"} on the lead page.
              </p>
            ) : null}
          </>
        )}
      </SectionCard>
    </FadeIn>
  );
}
