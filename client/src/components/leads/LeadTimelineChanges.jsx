import { useState } from "react";

import { Button } from "@/components/ui/button";
import { TIMELINE_ICONS } from "@/constants/leads/leadTimeline";
import { timelineTimeLabel } from "@/utils/leads/leadTimeline";
import { timelineClockLabel } from "@/utils/leads/leadTimelineDays";

// One-line stage / field change: quieter than notes and activities
function ChangeRow({ entry, authorName }) {
  const Icon = TIMELINE_ICONS[entry.kind];

  return (
    <li className="relative flex items-start gap-3">
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center">
        <span className="flex size-6 items-center justify-center rounded-md bg-muted text-muted-foreground ring-4 ring-card">
          <Icon className="size-3" aria-hidden="true" />
        </span>
      </span>
      <p className="min-w-0 flex-1 pt-1.5 text-sm [overflow-wrap:anywhere] text-muted-foreground">
        <span className="text-foreground">{entry.title}</span>
        {authorName ? ` · ${authorName}` : ""}
        {entry.detail ? <span className="block text-xs">{entry.detail}</span> : null}
      </p>
      <time dateTime={entry.at} title={timelineTimeLabel(entry)} className="shrink-0 pt-1.5 text-xs text-muted-foreground tabular-nums">
        {timelineClockLabel(entry.at)}
      </time>
    </li>
  );
}

function getButtonText(expanded, hidden) {
  if (expanded) return "Show less";
  if (hidden === 1) return "Show 1 earlier change";
  return `Show ${hidden} earlier changes`;
}

// Back-to-back system changes: the latest one shows, the rest open on demand
export function LeadTimelineChanges({ entries, memberName }) {
  const [expanded, setExpanded] = useState(false);
  const hidden = entries.length - 1;
  const shown = expanded ? entries : entries.slice(0, 1);

  return (
    <>
      {shown.map((entry) => (
        <ChangeRow key={entry.id} entry={entry} authorName={entry.authorId ? memberName(entry.authorId) : null} />
      ))}
      {hidden > 0 ? (
        <li className="pl-11">
          <Button type="button" variant="link" size="inline" className="text-xs" onClick={() => setExpanded((open) => !open)}>
            {getButtonText(expanded, hidden)}
          </Button>
        </li>
      ) : null}
    </>
  );
}
