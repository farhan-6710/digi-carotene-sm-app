import { useState } from "react";

import { CrmSegmentedControl } from "@/features/crm/components/CrmSegmentedControl";
import { LeadTimelineItem } from "@/features/crm/components/LeadTimelineItem";
import { LeadTimelineSystemRun } from "@/features/crm/components/LeadTimelineSystemRun";
import { TIMELINE_EMPTY_MESSAGES, TIMELINE_FILTERS } from "@/features/crm/constants/leadTimeline";
import type { LeadTimelineProps } from "@/features/crm/types/timelineComponents";
import type { LeadTimelineEntry, LeadTimelineFilter } from "@/features/crm/types/timelineTypes";
import { groupTimelineByDay } from "@/features/crm/utils/leadTimelineDayUtils";
import { filterTimeline } from "@/features/crm/utils/leadTimelineUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** Reverse-chronological feed grouped by day, with All · Notes · Activities · System filters (E6-S3). */
export function LeadTimeline({
  entries,
  memberName,
  currentMemberId,
  isAdmin,
  canEdit,
  actions,
  onCloseEntry,
}: LeadTimelineProps) {
  const [filter, setFilter] = useState<LeadTimelineFilter>("all");
  const days = groupTimelineByDay(filterTimeline(entries, filter));
  const filters = TIMELINE_FILTERS.map((item) => ({ ...item, count: filterTimeline(entries, item.id).length }));

  const isAuthor = (entry: LeadTimelineEntry) =>
    entry.kind === "note" && (isAdmin || (currentMemberId !== null && entry.authorId === currentMemberId));
  const canDelete = (entry: LeadTimelineEntry) =>
    entry.kind === "note" ? isAuthor(entry) : canEdit && entry.group === "activities";

  return (
    <section className="rounded-xl border border-border bg-card shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">Timeline</h2>
        <CrmSegmentedControl label="Timeline filter" items={filters} value={filter} onChange={setFilter} />
      </div>

      {days.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-muted-foreground">{TIMELINE_EMPTY_MESSAGES[filter]}</p>
      ) : (
        <div className="space-y-6 p-4 sm:p-5">
          {days.map((day) => (
            <div key={day.key} className="space-y-3">
              <h3 className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{day.label}</h3>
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
                      canEditNote={isAuthor(block.entry)}
                      canDelete={canDelete(block.entry)}
                      isSaving={actions.isSaving}
                      onClose={() => onCloseEntry(block.entry)}
                      onDelete={() => actions.setPendingDelete(block.entry)}
                      onSaveNote={(body) => actions.editNote(block.entry.refId, body)}
                    />
                  ),
                )}
              </ol>
            </div>
          ))}
        </div>
      )}

      <ConfirmationModal
        open={actions.pendingDelete !== null}
        onOpenChange={(open) => !open && actions.setPendingDelete(null)}
        title="Delete this entry?"
        description="It will be removed from the lead's timeline. This cannot be undone."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={actions.isSaving}
        onConfirm={actions.confirmDelete}
      />
    </section>
  );
}
