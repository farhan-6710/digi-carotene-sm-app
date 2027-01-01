import { useState } from "react";

import { DeleteTimelineEntryDialog } from "@/components/leads/DeleteTimelineEntryDialog";
import { LeadNoteForm } from "@/components/leads/LeadNoteForm";
import { LeadTimelineDay } from "@/components/leads/LeadTimelineDay";
import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { TablePagination } from "@/components/shared/TablePagination";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { TIMELINE_EMPTY_MESSAGES, TIMELINE_FILTERS } from "@/constants/leads/leadTimeline";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { groupTimelineByDay } from "@/utils/leads/leadTimelineDays";
import { filterTimeline } from "@/utils/leads/leadTimeline";

// Everything that happened with a lead, newest first, by day and in pages, with a field for a new note.
// canEdit: may also close and delete what is planned
export function LeadTimeline({ leadId, entries, canAddNote, canEdit, onCloseEntry }) {
  const [filter, setFilter] = useState("all");
  const [deletingEntry, setDeletingEntry] = useState(null);
  const shown = filterTimeline(entries, filter);
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: shown.length, resetKey: filter });
  const days = groupTimelineByDay(shown.slice(start, end));
  const filters = TIMELINE_FILTERS.map((item) => ({ ...item, count: filterTimeline(entries, item.id).length }));

  return (
    <FadeIn as="section" className="card-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-card py-3 max-sm:[&>[role=group]]:grid max-sm:[&>[role=group]]:w-full max-sm:[&>[role=group]]:grid-cols-2 max-sm:[&_button]:justify-center">
        <h2 className="section-title">Timeline</h2>
        <ViewSwitch label="Timeline filter" items={filters} value={filter} onChange={setFilter} />
      </div>

      {canAddNote ? (
        <div className="border-b p-card">
          <LeadNoteForm leadId={leadId} />
        </div>
      ) : null}

      <FadeInOnChange tab={filter}>
        {days.length === 0 ? (
          <p className="px-card py-10 text-center text-sm text-muted-foreground">{TIMELINE_EMPTY_MESSAGES[filter]}</p>
        ) : (
          <div className="space-y-6 p-card">
            {days.map((day) => (
              <LeadTimelineDay
                key={day.key}
                day={day}
                canEdit={canEdit}
                onCloseEntry={onCloseEntry}
                onDeleteEntry={setDeletingEntry}
              />
            ))}
          </div>
        )}
        {pageCount > 1 ? (
          <div className="border-t px-card py-2">
            <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} total={shown.length} />
          </div>
        ) : null}
      </FadeInOnChange>

      <DeleteTimelineEntryDialog entry={deletingEntry} onClose={() => setDeletingEntry(null)} />
    </FadeIn>
  );
}
