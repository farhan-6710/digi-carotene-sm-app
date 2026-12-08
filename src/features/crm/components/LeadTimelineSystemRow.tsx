import { TIMELINE_ICONS } from "@/features/crm/constants/leadTimeline";
import type { LeadTimelineSystemRowProps } from "@/features/crm/types/timelineComponents";
import { timelineClockLabel } from "@/features/crm/utils/leadTimelineDayUtils";
import { timelineTimeLabel } from "@/features/crm/utils/leadTimelineUtils";

/** One-line stage / field change: quieter than notes and activities. */
export function LeadTimelineSystemRow({ entry, authorName }: LeadTimelineSystemRowProps) {
  const Icon = TIMELINE_ICONS[entry.kind];

  return (
    <li className="relative flex items-start gap-3">
      <span className="relative z-10 flex size-8 shrink-0 items-center justify-center">
        <span className="flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground ring-4 ring-card">
          <Icon className="size-3" aria-hidden="true" />
        </span>
      </span>
      <p className="min-w-0 flex-1 pt-1.5 text-sm text-muted-foreground">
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
