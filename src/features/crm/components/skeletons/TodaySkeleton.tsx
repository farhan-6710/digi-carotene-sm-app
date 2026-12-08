import { CrmSummaryCard } from "@/features/crm/components/CrmSummaryCard";
import { MyDayRowItem } from "@/features/crm/components/MyDayRowItem";
import { TodayLeadList } from "@/features/crm/components/TodayLeadList";
import { SKELETON_LEADS } from "@/features/crm/constants/skeletons";
import type { TodaySkeletonProps } from "@/features/crm/types/skeletonComponents";
import { Phantom } from "@/shared/components/Phantom";

const noop = () => {};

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
      <div className="space-y-6">
        {showCards ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {["Overdue", "Due today", "No next step", "Going cold"].map((label) => (
              <CrmSummaryCard key={label} label={label} value={0} />
            ))}
          </div>
        ) : null}
        <section className="space-y-2">
          <h2 className="text-sm font-semibold">Overdue</h2>
          <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {SKELETON_LEADS.slice(0, 4).map((lead) => (
              <MyDayRowItem
                key={lead.id}
                row={{ id: lead.id, leadId: lead.id, name: lead.name, phone: lead.phone_e164, stage: lead.stage, meta: "Due date and time", onLog: noop, onReschedule: noop }}
              />
            ))}
          </ul>
        </section>
      </div>
    </Phantom>
  );
}
