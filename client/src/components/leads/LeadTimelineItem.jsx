import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

import { LeadTimelineNoteEditor } from "@/components/leads/LeadTimelineNoteEditor";
import { TIMELINE_ICONS } from "@/constants/crm/leadTimeline";
import { timelineClockLabel } from "@/utils/crm/leadTimelineDayUtils";
import { timelineTimeLabel } from "@/utils/crm/leadTimelineUtils";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// A note, call, meeting, task, follow-up or attachment on the lead timeline
export function LeadTimelineItem({
  entry,
  authorName,
  canClose,
  canEditNote,
  canDelete,
  onClose,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const Icon = TIMELINE_ICONS[entry.kind];
  const isNote = entry.kind === "note";

  return (
    <li className="group relative flex gap-3">
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground ring-4 ring-card">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-medium [overflow-wrap:anywhere] text-foreground">{entry.title}</p>
            {entry.isOpen ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                Open
              </span>
            ) : null}
          </div>
          <time dateTime={entry.at} title={timelineTimeLabel(entry)} className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {timelineClockLabel(entry.at)}
          </time>
        </div>

        {editing ? (
          <LeadTimelineNoteEditor noteId={entry.refId} initial={entry.detail} onDone={() => setEditing(false)} />
        ) : entry.detail ? (
          <p
            className={cn(
              "text-sm [overflow-wrap:anywhere] whitespace-pre-wrap",
              isNote ? "rounded-md border bg-background px-3 py-2" : "text-muted-foreground",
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
            {authorName ? <PersonAvatar name={authorName} className="size-5 text-xs" /> : null}
            {authorName}
          </p>
          {editing ? null : (
            <div className="flex items-center gap-1">
              {canClose ? <Button size="sm" variant="outline" onClick={onClose}>Done</Button> : null}
              <span className="flex items-center gap-1 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                {canEditNote ? (
                  <Button size="icon-sm" variant="ghost" aria-label="Edit note" onClick={() => setEditing(true)}>
                    <Pencil />
                  </Button>
                ) : null}
                {canDelete ? (
                  <Button size="icon-sm" variant="ghost" aria-label="Delete entry" className="text-destructive" onClick={onDelete}>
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
