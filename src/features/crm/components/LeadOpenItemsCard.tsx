import { OPEN_ITEMS_LIMIT, TIMELINE_ICONS, TIMELINE_ICON_CLASS } from "@/features/crm/constants/leadTimeline";
import type { LeadOpenItemsCardProps } from "@/features/crm/types/leadDetailComponents";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { openTimelineItems } from "@/features/crm/utils/leadTimelineDayUtils";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Open calls, meetings, tasks and follow-ups, soonest first, so the next step is never buried in the timeline. */
export function LeadOpenItemsCard({ entries, canClose, onCloseEntry }: LeadOpenItemsCardProps) {
  const items = openTimelineItems(entries, OPEN_ITEMS_LIMIT);
  const total = entries.filter((entry) => entry.isOpen).length;
  if (items.length === 0 && !canClose) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-foreground">Up next</h2>
        {total > 0 ? <span className="text-xs text-muted-foreground tabular-nums">{total} open</span> : null}
      </div>
      {items.length === 0 ? (
        <p className="px-4 py-4 text-sm text-muted-foreground sm:px-5">Nothing open. Log a call or schedule a meeting.</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {items.map((entry) => {
            const Icon = TIMELINE_ICONS[entry.kind];
            const overdue = isPastDue(entry.at);
            return (
              <li key={entry.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", TIMELINE_ICON_CLASS[entry.kind])}>
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">{entry.title}</p>
                  <p className={cn("text-xs", overdue ? "font-medium text-destructive" : "text-muted-foreground")}>
                    {overdue ? "Overdue · " : ""}
                    {formatIstDateTime(entry.at)}
                  </p>
                  {entry.followUp?.note ? (
                    <p className="line-clamp-2 text-xs text-muted-foreground" title={entry.followUp.note}>{entry.followUp.note}</p>
                  ) : null}
                </div>
                {canClose ? (
                  <Button type="button" size="xs" variant="outline" onClick={() => onCloseEntry(entry)}>
                    Done
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
