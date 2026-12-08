import { CircleCheck } from "lucide-react";

import { MyDaySections } from "@/features/crm/components/MyDaySection";
import { TodaySkeleton } from "@/features/crm/components/skeletons/TodaySkeleton";
import { TodayGlance } from "@/features/crm/components/TodayGlance";
import { TodayLeadList } from "@/features/crm/components/TodayLeadList";
import { COLD_PREVIEW_LIMIT, RECENT_ACTIVITY_LIMIT } from "@/features/crm/constants/today";
import type { TodayContentProps } from "@/features/crm/types/todayTypes";
import { recentlyActive } from "@/features/crm/utils/todayUtils";
import { cn } from "@/shared/lib/utils";

/** Work queue on the left; day summary and going-cold leads in a side rail (today only). */
export function TodayContent({ today, onLog, onLogNew, onReschedule }: TodayContentProps) {
  const { data, isLoading } = today.day;

  if (isLoading || today.leadsQuery.isLoading) {
    return <TodaySkeleton activity={today.tab === "activity"} showCards={!today.date} />;
  }
  // The page shows the error banner; empty lists here would read as "All caught up".
  if (today.day.error || today.leadsQuery.error) return null;
  if (today.tab === "activity") {
    return (
      <TodayLeadList title="Recent activity" empty="Nothing logged yet." leads={recentlyActive(today.leads, RECENT_ACTIVITY_LIMIT)} />
    );
  }

  const showRail = !today.date;
  const nothingDue = [data.overdue, data.dueToday, data.newLeads, data.meetings].every((list) => !list.length);

  return (
    <div className={cn("grid items-start gap-5", showRail && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
      {nothingDue ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card px-4 py-14 text-center">
          <CircleCheck className="size-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">All caught up</p>
          <p className="text-sm text-muted-foreground">Nothing due{today.date ? " on this date" : " today"}.</p>
        </div>
      ) : (
        <MyDaySections
          overdue={data.overdue}
          dueToday={data.dueToday}
          newLeads={data.newLeads}
          meetings={data.meetings}
          onLog={onLog}
          onLogNew={onLogNew}
          onReschedule={onReschedule}
        />
      )}
      {showRail ? (
        // Sticks to the top of the scrolling page so the summary stays in view while the queue scrolls.
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">
          <TodayGlance today={today} />
          <TodayLeadList title="Going cold" empty="No open lead has gone quiet." leads={today.cold} limit={COLD_PREVIEW_LIMIT} />
        </aside>
      ) : null}
    </div>
  );
}
