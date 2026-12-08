import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { LeadTimelineNoteEditor } from "@/features/crm/components/LeadTimelineNoteEditor";
import { TIMELINE_ICONS, TIMELINE_ICON_CLASS } from "@/features/crm/constants/leadTimeline";
import type { LeadTimelineItemProps } from "@/features/crm/types/timelineComponents";
import { timelineClockLabel } from "@/features/crm/utils/leadTimelineDayUtils";
import { timelineTimeLabel } from "@/features/crm/utils/leadTimelineUtils";
import { MemberInitialsAvatar } from "@/shared/components/MemberInitialsAvatar";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** A note, call, meeting, task, follow-up or attachment on the lead timeline. */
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
  const [editing, setEditing] = useState(false);
  const Icon = TIMELINE_ICONS[entry.kind];
  const isNote = entry.kind === "note";

  return (
    <li className="group relative flex gap-3">
      <span className={cn("relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card", TIMELINE_ICON_CLASS[entry.kind])}>
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-medium text-foreground">{entry.title}</p>
            {entry.isOpen ? (
              <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 uppercase dark:text-amber-300">
                Open
              </span>
            ) : null}
          </div>
          <time dateTime={entry.at} title={timelineTimeLabel(entry)} className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {timelineClockLabel(entry.at)}
          </time>
        </div>

        {editing ? (
          <LeadTimelineNoteEditor initial={entry.detail ?? ""} isSaving={isSaving} onSave={onSaveNote} onDone={() => setEditing(false)} />
        ) : entry.detail ? (
          <p
            className={cn(
              "text-sm whitespace-pre-wrap",
              isNote ? "rounded-lg border border-border/60 bg-muted/40 px-3 py-2 text-foreground" : "text-muted-foreground",
            )}
          >
            {entry.detail}
          </p>
        ) : null}
        {entry.url ? (
          <a href={entry.url} target="_blank" rel="noreferrer" className="block truncate text-xs text-primary underline">
            {entry.url}
          </a>
        ) : null}

        <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {authorName ? <MemberInitialsAvatar name={authorName} className="size-5 text-[9px]" /> : null}
            {authorName}
          </p>
          {editing ? null : (
            <div className="flex items-center gap-1">
              {canClose ? <Button size="xs" variant="outline" onClick={onClose}>Close with outcome</Button> : null}
              <span className="flex items-center gap-1 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                {canEditNote ? (
                  <Button size="icon-xs" variant="ghost" aria-label="Edit note" onClick={() => setEditing(true)}>
                    <Pencil />
                  </Button>
                ) : null}
                {canDelete ? (
                  <Button size="icon-xs" variant="ghost" aria-label="Delete entry" className="text-destructive" onClick={onDelete}>
                    <Trash2 />
                  </Button>
                ) : null}
              </span>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
