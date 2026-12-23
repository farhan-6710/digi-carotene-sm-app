import { TodayLeadList } from "@/components/crm/TodayLeadList";
import { TodaySections } from "@/components/crm/TodaySections";
import { SKELETON_LEADS } from "@/constants/crm/skeletons";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

const noop = () => {};
const today = { overdue: [], due_today: [], meetings: [], new_leads: SKELETON_LEADS.slice(0, 4) };

// Same shape as Today: queue cards, plus the cards beside the list when looking at today
export function TodaySkeleton({ activity, showSideCards }) {
  if (activity) {
    return (
      <LoadingSkeleton>
        <TodayLeadList title="Recent activity" empty="" leads={SKELETON_LEADS} />
      </LoadingSkeleton>
    );
  }
  return (
    <LoadingSkeleton>
      <div className={cn("grid items-start gap-5", showSideCards && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
        <TodaySections today={today} onLog={noop} onLogNew={noop} onReschedule={noop} />
        {showSideCards ? <TodayLeadList title="Going cold" empty="" leads={SKELETON_LEADS.slice(0, 4)} /> : null}
      </div>
    </LoadingSkeleton>
  );
}
