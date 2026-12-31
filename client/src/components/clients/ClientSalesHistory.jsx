import { useQuery } from "@tanstack/react-query";

import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { CardLink } from "@/components/shared/CardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SectionCard } from "@/components/shared/SectionCard";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchLeadHistory } from "@/services/leads/leadsService";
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

// The newest notes on the lead, and how many older ones there are
function NoteList({ notes }) {
  const hiddenNotes = notes.length - SHOWN_NOTES;

  return (
    <>
      <ul aria-label="Notes" className="divide-y border-t">
        {notes.slice(0, SHOWN_NOTES).map((note) => (
          <li key={note.id} className="py-3">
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
          {hiddenNotes} older {hiddenNotes === 1 ? "note" : "notes"} on the lead page.
        </p>
      ) : null}
    </>
  );
}

// The error, the skeleton or the stages and notes. After a failed reload the older ones stay
function SalesHistoryContent({ history }) {
  const { stages, notes } = history.data ?? { stages: [], notes: [] };

  return (
    <>
      {history.isPending ? <RowsSkeleton rows={2} /> : null}
      {history.isError ? (
        <ErrorBanner message={history.error.message} onRetry={() => void history.refetch()} />
      ) : null}
      {stages.length > 0 ? <StageList stages={stages} /> : null}
      {notes.length > 0 ? <NoteList notes={notes} /> : null}
    </>
  );
}

// "Sales history" on the client page: the stages and notes of the lead the client came from
export function ClientSalesHistory({ lead }) {
  // Fetch the stages and notes of the lead
  const history = useQuery({
    queryKey: QUERY_KEYS.CLIENT_SALES_HISTORY(lead.id),
    queryFn: () => fetchLeadHistory(lead.id),
  });
  const isEmpty = history.isSuccess && history.data.stages.length === 0 && history.data.notes.length === 0;

  return (
    <FadeIn>
      <SectionCard
        title="Sales history"
        description={isEmpty ? "No stage changes or notes on the lead they came from." : null}
        aside={<CardLink to={buildLeadDetailPath(lead.id)}>Open lead</CardLink>}
      >
        {isEmpty ? null : <SalesHistoryContent history={history} />}
      </SectionCard>
    </FadeIn>
  );
}
