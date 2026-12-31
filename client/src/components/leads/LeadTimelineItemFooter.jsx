import { Pencil, Trash2 } from "lucide-react";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { Button } from "@/components/ui/button";

// The last row of an entry on the lead timeline: who wrote it, and its buttons. While the note is edited they are hidden
export function LeadTimelineItemFooter({ authorName, isEditing, canClose, canEditNote, canDelete, onClose, onEdit, onDelete }) {
  return (
    <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {authorName ? <PersonAvatar name={authorName} className="size-5 text-xs" /> : null}
        {authorName}
      </p>
      {isEditing ? null : (
        <div className="flex items-center gap-1">
          {canClose ? <Button size="sm" variant="outline" onClick={onClose}>Done</Button> : null}
          {canEditNote ? (
            <Button size="icon-sm" variant="ghost" aria-label="Edit note" onClick={onEdit}>
              <Pencil />
            </Button>
          ) : null}
          {canDelete ? (
            <Button size="icon-sm" variant="ghost" aria-label="Delete entry" className="text-destructive" onClick={onDelete}>
              <Trash2 />
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
