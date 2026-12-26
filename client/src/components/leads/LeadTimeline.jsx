import { useState } from "react";

import { DeleteTimelineEntryDialog } from "@/components/leads/DeleteTimelineEntryDialog";
import { LeadNoteForm } from "@/components/leads/LeadNoteForm";
import { LeadTimelineItem } from "@/components/leads/LeadTimelineItem";
import { LeadTimelineSystemRun } from "@/components/leads/LeadTimelineSystemRun";
import { FadeIn } from "@/components/shared/FadeIn";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TablePagination } from "@/components/shared/TablePagination";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { TIMELINE_EMPTY_MESSAGES, TIMELINE_FILTERS } from "@/constants/crm/leadTimeline";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { groupTimelineByDay } from "@/utils/crm/leadTimelineDayUtils";
import { filterTimeline } from "@/utils/crm/leadTimelineUtils";

// Everything that happened with a lead, newest first, by day and in pages, with a field for a new note.
// canEdit: may also close and delete what is planned
export function LeadTimeline({ leadId, entries, canAddNote, canEdit, onCloseEntry }) {
  const { teamMemberId } = useAuth();
  const { getScope } = usePermission();
  const { memberName } = useCrmMembers();
  const [filter, setFilter] = useState("all");
  const [deletingEntry, setDeletingEntry] = useState(null);
  const shown = filterTimeline(entries, filter);
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: shown.length, resetKey: filter });
  const days = groupTimelineByDay(shown.slice(start, end));
  const filters = TIMELINE_FILTERS.map((item) => ({ ...item, count: filterTimeline(entries, item.id).length }));

  // Only the author, and who may delete every lead, may change a note
  const canEditNote = (entry) =>
    entry.kind === "note" && (getScope("leads.delete") === "all" || (teamMemberId && entry.authorId === teamMemberId));
  const canDelete = (entry) =>
    entry.kind === "note" ? canEditNote(entry) : canEdit && entry.group === "activities";

  return (
    <FadeIn as="section" className="raised-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 max-sm:[&>[role=group]]:grid max-sm:[&>[role=group]]:w-full max-sm:[&>[role=group]]:grid-cols-2 max-sm:[&_button]:justify-center sm:px-5">
        <h2 className="section-title">Timeline</h2>
        <ViewSwitch label="Timeline filter" items={filters} value={filter} onChange={setFilter} />
      </div>

      {canAddNote ? (
        <div className="border-b p-4 sm:px-5">
          <LeadNoteForm leadId={leadId} />
        </div>
      ) : null}

      <TabFadeIn tab={filter}>
        {days.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{TIMELINE_EMPTY_MESSAGES[filter]}</p>
        ) : (
          <div className="space-y-6 p-4 sm:p-5">
            {days.map((day) => (
              <div key={day.key} className="space-y-3">
                <h3 className="text-xs font-semibold text-muted-foreground">{day.label}</h3>
                <ol className="relative space-y-4 before:absolute before:top-4 before:bottom-4 before:left-4 before:w-px before:bg-border">
                  {day.blocks.map((block) =>
                    block.type === "system" ? (
                      <LeadTimelineSystemRun key={block.id} entries={block.entries} memberName={memberName} />
                    ) : (
                      <LeadTimelineItem
                        key={block.entry.id}
                        entry={block.entry}
                        authorName={block.entry.authorId ? memberName(block.entry.authorId) : null}
                        canClose={canEdit && block.entry.isOpen}
                        canEditNote={canEditNote(block.entry)}
                        canDelete={canDelete(block.entry)}
                        onClose={() => onCloseEntry(block.entry)}
                        onDelete={() => setDeletingEntry(block.entry)}
                      />
                    ),
                  )}
                </ol>
              </div>
            ))}
          </div>
        )}
        {pageCount > 1 ? (
          <div className="border-t px-4 py-2.5 sm:px-5">
            <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
          </div>
        ) : null}
      </TabFadeIn>

      <DeleteTimelineEntryDialog entry={deletingEntry} onClose={() => setDeletingEntry(null)} />
    </FadeIn>
  );
}
