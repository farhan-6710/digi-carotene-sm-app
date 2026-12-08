import { MyDaySections } from "@/features/crm/components/MyDaySection";
import { TodayLeadList } from "@/features/crm/components/TodayLeadList";
import { SKELETON_LEADS } from "@/features/crm/constants/skeletons";
import type { TodaySkeletonProps } from "@/features/crm/types/skeletonComponents";
import { Phantom } from "@/shared/components/Phantom";
import { cn } from "@/shared/lib/utils";

const noop = () => {};

/** Same shape as Today: queue cards, plus the side rail when looking at today. */
export function TodaySkeleton({ activity, showCards }: TodaySkeletonProps) {
  if (activity) {
    return (
      <Phantom>
        <TodayLeadList title="Recent activity" empty="" leads={SKELETON_LEADS} />
      </Phantom>
    );
  }
  return (
    <Phantom>
      <div className={cn("grid items-start gap-5", showCards && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
        <MyDaySections overdue={[]} dueToday={[]} meetings={[]} newLeads={SKELETON_LEADS.slice(0, 4).map((lead) => ({ ...lead, owner_id: null }))} onLog={noop} onLogNew={noop} onReschedule={noop} />
        {showCards ? <TodayLeadList title="Going cold" empty="" leads={SKELETON_LEADS.slice(0, 4)} /> : null}
      </div>
    </Phantom>
  );
}
