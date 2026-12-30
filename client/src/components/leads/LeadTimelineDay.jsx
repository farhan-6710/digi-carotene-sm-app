import { LeadTimelineChanges } from "@/components/leads/LeadTimelineChanges";
import { LeadTimelineItem } from "@/components/leads/LeadTimelineItem";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";

// One day of the timeline of a lead. canEdit: may also close and delete what is planned
export function LeadTimelineDay({ day, canEdit, onCloseEntry, onDeleteEntry }) {
  const { teamMemberId } = useAuth();
  const { getScope } = usePermission();
  const { memberName } = useCrmMembers();

  // Only the author, and who may delete every lead, may change a note
  const canEditNote = (entry) =>
    entry.kind === "note" && (getScope("leads.delete") === "all" || (teamMemberId && entry.authorId === teamMemberId));
  const canDelete = (entry) =>
    entry.kind === "note" ? canEditNote(entry) : canEdit && entry.group === "activities";

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-muted-foreground">{day.label}</h3>
      <ol className="relative space-y-4 before:absolute before:top-4 before:bottom-4 before:left-4 before:w-px before:bg-border">
        {day.blocks.map((block) =>
          block.type === "system" ? (
            <LeadTimelineChanges key={block.id} entries={block.entries} memberName={memberName} />
          ) : (
            <LeadTimelineItem
              key={block.entry.id}
              entry={block.entry}
              authorName={block.entry.authorId ? memberName(block.entry.authorId) : null}
              canClose={canEdit && block.entry.isOpen}
              canEditNote={canEditNote(block.entry)}
              canDelete={canDelete(block.entry)}
              onClose={() => onCloseEntry(block.entry)}
              onDelete={() => onDeleteEntry(block.entry)}
            />
          ),
        )}
      </ol>
    </div>
  );
}
