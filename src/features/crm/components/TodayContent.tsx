import { CircleCheck } from "lucide-react";
import { useNavigate } from "react-router";

import { CrmSummaryCard } from "@/features/crm/components/CrmSummaryCard";
import { MyDaySections } from "@/features/crm/components/MyDaySection";
import { TodaySkeleton } from "@/features/crm/components/skeletons/TodaySkeleton";
import { TodayLeadList } from "@/features/crm/components/TodayLeadList";
import { LEADS_MANAGEMENT_PATH } from "@/features/crm/constants/routes";
import { RECENT_ACTIVITY_LIMIT, SCOPE_ALL } from "@/features/crm/constants/today";
import type { TodayContentProps } from "@/features/crm/types/todayTypes";
import { recentlyActive } from "@/features/crm/utils/todayUtils";

/** Stat cards, then the to-do sections or the recent activity list. */
export function TodayContent({ today, onLog, onLogNew, onReschedule }: TodayContentProps) {
  const navigate = useNavigate();
  const { data, isLoading } = today.day;

  if (isLoading || today.leadsQuery.isLoading) {
    return <TodaySkeleton activity={today.tab === "activity"} showCards={!today.date} />;
  }
  // The page shows the error banner; empty lists here would read as "All caught up".
  if (today.day.error || today.leadsQuery.error) return null;
  if (today.tab === "activity") {
    return (
      <TodayLeadList
        title="Recent activity"
        empty="Nothing logged yet."
        leads={recentlyActive(today.leads, RECENT_ACTIVITY_LIMIT)}
      />
    );
  }

  const cold = today.date ? [] : today.cold;
  const nothingDue = [data.overdue, data.dueToday, data.newLeads, data.meetings, cold].every((list) => !list.length);
  const noStepQuery = `followUp=none${today.scope === SCOPE_ALL ? "" : `&owner=${today.scope}`}`;

  return (
    <div className="space-y-6">
      {today.date ? null : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <CrmSummaryCard label="Overdue" value={data.overdue.length} />
          <CrmSummaryCard label="Due today" value={data.dueToday.length} />
          <CrmSummaryCard
            label="No next step"
            value={today.noStep.length}
            onClick={() => navigate(`${LEADS_MANAGEMENT_PATH}?${noStepQuery}`)}
          />
          <CrmSummaryCard label="Going cold" value={today.cold.length} />
        </div>
      )}
      {nothingDue ? (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <CircleCheck className="size-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">All caught up</p>
          <p className="text-sm text-muted-foreground">Nothing due{today.date ? " on this date" : ""}.</p>
        </div>
      ) : (
        <>
          <MyDaySections
            overdue={data.overdue}
            dueToday={data.dueToday}
            newLeads={data.newLeads}
            meetings={data.meetings}
            onLog={onLog}
            onLogNew={onLogNew}
            onReschedule={onReschedule}
          />
          {cold.length ? <TodayLeadList title="Going cold" empty="" leads={cold} /> : null}
        </>
      )}
    </div>
  );
}
