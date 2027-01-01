import { useState } from "react";

import { LeadTimelineItemFooter } from "@/components/leads/LeadTimelineItemFooter";
import { LeadTimelineNoteEditor } from "@/components/leads/LeadTimelineNoteEditor";
import { TIMELINE_ICONS } from "@/constants/leads/leadTimeline";
import { timelineClockLabel } from "@/utils/leads/leadTimelineDays";
import { timelineTimeLabel } from "@/utils/leads/leadTimeline";
import { cn } from "@/lib/utils";

// A note, call, meeting, task or follow-up on the lead timeline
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
    <li className="relative flex gap-3">
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/20 bg-card text-primary ring-4 ring-card">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-2 pt-1">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-semibold [overflow-wrap:anywhere] text-foreground">{entry.title}</p>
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
        ) : null}
        {!editing && entry.detail ? (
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

        <LeadTimelineItemFooter
          authorName={authorName}
          isEditing={editing}
          canClose={canClose}
          canEditNote={canEditNote}
          canDelete={canDelete}
          onClose={onClose}
          onEdit={() => setEditing(true)}
          onDelete={onDelete}
        />
      </div>
    </li>
  );
}
