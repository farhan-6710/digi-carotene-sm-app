import { FollowUpsLeadList } from "@/components/crm/FollowUpsLeadList";
import { FollowUpsSections } from "@/components/crm/FollowUpsSections";
import { SKELETON_LEADS } from "@/constants/crm/skeletons";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

const noop = () => {};
const today = { overdue: [], due_today: [], meetings: [], new_leads: SKELETON_LEADS.slice(0, 4) };

// Same shape as Today: queue cards, plus the cards beside the list when looking at today
export function FollowUpsSkeleton({ activity, showSideCards }) {
  if (activity) {
    return (
      <LoadingSkeleton>
        <FollowUpsLeadList title="Recent activity" empty="" leads={SKELETON_LEADS} />
      </LoadingSkeleton>
    );
  }
  return (
    <LoadingSkeleton>
      <div className={cn("grid items-start gap-5", showSideCards && "lg:grid-cols-[minmax(0,1fr)_19rem]")}>
        <FollowUpsSections today={today} onLog={noop} onLogNew={noop} onReschedule={noop} />
        {showSideCards ? <FollowUpsLeadList title="Going cold" empty="" leads={SKELETON_LEADS.slice(0, 4)} /> : null}
      </div>
    </LoadingSkeleton>
  );
}
