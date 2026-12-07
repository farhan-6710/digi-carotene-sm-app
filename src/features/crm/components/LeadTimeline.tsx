import { useState } from "react";

import { LeadTimelineItem } from "@/features/crm/components/LeadTimelineItem";
import { TIMELINE_EMPTY_MESSAGES, TIMELINE_FILTERS } from "@/features/crm/constants/leadTimeline";
import type { LeadTimelineProps } from "@/features/crm/types/timelineComponents";
import type { LeadTimelineEntry, LeadTimelineFilter } from "@/features/crm/types/timelineTypes";
import { filterTimeline } from "@/features/crm/utils/leadTimelineUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { cn } from "@/shared/lib/utils";

/** One reverse-chronological feed with All · Notes · Activities · System chips (E6-S3). */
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
  const visible = filterTimeline(entries, filter);

  const isAuthor = (entry: LeadTimelineEntry) =>
    entry.kind === "note" && (isAdmin || (currentMemberId !== null && entry.authorId === currentMemberId));
  const canDelete = (entry: LeadTimelineEntry) =>
    entry.kind === "note" ? isAuthor(entry) : canEdit && entry.group === "activities";

  return (
    <section className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="mb-3 space-y-1">
        <h2 className="text-sm font-semibold text-foreground">Timeline</h2>
        <p className="text-xs text-muted-foreground">Notes, calls, meetings, and system changes on this lead.</p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {TIMELINE_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cn(
              "h-8 rounded-full border px-3 text-sm font-medium transition-colors",
              filter === item.id ? "border-primary bg-primary/15 text-primary" : "border-border hover:bg-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{TIMELINE_EMPTY_MESSAGES[filter]}</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {visible.map((entry) => (
            <LeadTimelineItem
              key={entry.id}
              entry={entry}
              authorName={entry.authorId ? memberName(entry.authorId) : null}
              canClose={canEdit && entry.isOpen}
              canEditNote={isAuthor(entry)}
              canDelete={canDelete(entry)}
              isSaving={actions.isSaving}
              onClose={() => onCloseEntry(entry)}
              onDelete={() => actions.setPendingDelete(entry)}
              onSaveNote={(body) => actions.editNote(entry.refId, body)}
            />
          ))}
        </ul>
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
