import { CircleCheck } from "lucide-react";

import { FollowUpsGlance } from "@/components/crm/FollowUpsGlance";
import { FollowUpsLeadList } from "@/components/crm/FollowUpsLeadList";
import { FollowUpsSections } from "@/components/crm/FollowUpsSections";
import { COLD_PREVIEW_LIMIT, RECENT_ACTIVITY_LIMIT } from "@/constants/crm/followUps";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { goingCold, noNextStep, recentlyActive } from "@/utils/crm/followUpsUtils";
import { cn } from "@/lib/utils";

// The work of the day, with a summary and the leads that go cold beside it (today only).
// The other tab shows the leads with the latest activity
export function FollowUpsContent({ today, leads, tab, scope, date, onLog, onLogNew, onReschedule }) {
  const { settings } = useCrmConfig();

  if (tab === "activity") {
    return (
      <FollowUpsLeadList title="Recent activity" empty="Nothing logged yet." leads={recentlyActive(leads, RECENT_ACTIVITY_LIMIT)} />
    );
  }

  const showSideCards = !date;
  const nothingDue = [today.overdue, today.due_today, today.new_leads, today.meetings].every((list) => !list.length);

  return (
    <div className={cn("grid items-start gap-5", showSideCards && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
      {nothingDue ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-card px-4 py-14 text-center">
          <CircleCheck className="size-8 text-primary" aria-hidden="true" />
          <p className="font-semibold">All caught up</p>
          <p className="text-sm text-muted-foreground">Nothing due{date ? " on this date" : " today"}.</p>
        </div>
      ) : (
        <FollowUpsSections today={today} onLog={onLog} onLogNew={onLogNew} onReschedule={onReschedule} />
      )}
      {showSideCards ? (
        // Sticks to the top of the scrolling page so the summary stays in view while the queue scrolls.
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-6">
          <FollowUpsGlance today={today} noNextStepCount={noNextStep(leads).length} scope={scope} />
          <FollowUpsLeadList
            title="Going cold"
            empty="No open lead has gone quiet."
            leads={goingCold(leads, settings.cold_after_days)}
            limit={COLD_PREVIEW_LIMIT}
          />
        </aside>
      ) : null}
    </div>
  );
}
