import { useState } from "react";

import { TIMELINE_ICONS } from "@/features/crm/constants/leadTimeline";
import type { LeadTimelineItemProps } from "@/features/crm/types/timelineComponents";
import { timelineTimeLabel } from "@/features/crm/utils/leadTimelineUtils";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function LeadTimelineItem({
  entry,
  authorName,
  canClose,
  canEditNote,
  canDelete,
  isSaving = false,
  onClose,
  onDelete,
  onSaveNote,
}: LeadTimelineItemProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const Icon = TIMELINE_ICONS[entry.kind];

  return (
    <li className="flex gap-3 py-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-sm font-medium text-foreground">{entry.title}</p>
          {entry.isOpen ? (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 uppercase dark:text-amber-300">
              Open
            </span>
          ) : null}
        </div>
        {draft !== null ? (
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={isSaving}
            className={cn(formFieldClassName, "mt-1 min-h-20 resize-none")}
          />
        ) : entry.detail ? (
          <p className="text-sm whitespace-pre-wrap text-muted-foreground">{entry.detail}</p>
        ) : null}
        {entry.url ? (
          <a href={entry.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary underline">
            {entry.url}
          </a>
        ) : null}
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {authorName ? <MemberInitialsAvatar name={authorName} className="size-5 text-[9px]" /> : null}
          {authorName ? `${authorName} · ` : ""}
          {timelineTimeLabel(entry)}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {draft !== null ? (
            <>
              <Button size="sm" disabled={isSaving || !draft.trim()} onClick={async () => (await onSaveNote(draft)) && setDraft(null)}>
                Save
              </Button>
              <Button size="sm" variant="outline" disabled={isSaving} onClick={() => setDraft(null)}>
                Cancel
              </Button>
            </>
          ) : (
            <>
              {canClose ? <Button size="sm" variant="outline" onClick={onClose}>Close with outcome</Button> : null}
              {canEditNote ? <Button size="sm" variant="ghost" onClick={() => setDraft(entry.detail ?? "")}>Edit</Button> : null}
              {canDelete ? <Button size="sm" variant="ghost" className="text-destructive" onClick={onDelete}>Delete</Button> : null}
            </>
          )}
        </div>
      </div>
    </li>
  );
}
