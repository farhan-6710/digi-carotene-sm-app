import { MyDaySections } from "@/components/crm/MyDaySection";
import { TodayLeadList } from "@/components/crm/TodayLeadList";
import { SKELETON_LEADS } from "@/constants/crm/skeletons";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

const noop = () => {};

/** Same shape as Today: queue cards, plus the side rail when looking at today. */
export function TodaySkeleton({ activity, showCards }) {
  if (activity) {
    return (
      <LoadingSkeleton>
        <TodayLeadList title="Recent activity" empty="" leads={SKELETON_LEADS} />
      </LoadingSkeleton>
    );
  }
  return (
    <LoadingSkeleton>
      <div className={cn("grid items-start gap-5", showCards && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
        <MyDaySections overdue={[]} dueToday={[]} meetings={[]} newLeads={SKELETON_LEADS.slice(0, 4).map((lead) => ({ ...lead, owner_id: null }))} onLog={noop} onLogNew={noop} onReschedule={noop} />
        {showCards ? <TodayLeadList title="Going cold" empty="" leads={SKELETON_LEADS.slice(0, 4)} /> : null}
      </div>
    </LoadingSkeleton>
  );
}
