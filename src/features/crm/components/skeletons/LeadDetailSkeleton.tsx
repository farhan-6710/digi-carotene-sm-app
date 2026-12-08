import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { LeadDetailHeader } from "@/features/crm/components/LeadDetailHeader";
import { LeadDetailSidebar } from "@/features/crm/components/LeadDetailSidebar";
import { SKELETON_LEADS } from "@/features/crm/constants/skeletons";
import { Phantom } from "@/shared/components/Phantom";

const noop = () => {};
const lead = SKELETON_LEADS[0];

/** Same grid as the lead page: header, contact and deal cards, activity and timeline. */
export function LeadDetailSkeleton() {
  return (
    <div className="space-y-6">
      <Phantom>
        <LeadDetailHeader
          lead={lead}
          canReassign={false}
          canConvert={false}
          canMerge={false}
          canDelete={false}
          ownerOptions={[]}
          onStage={noop}
          onOwner={noop}
          onEdit={noop}
          onMerge={noop}
          onHistory={noop}
          onDelete={noop}
          onConvert={noop}
        />
      </Phantom>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 lg:order-last">
          <Phantom>
            <LeadDetailSidebar lead={lead} onQuickAction={noop} />
          </Phantom>
        </div>
        <div className="min-w-0 space-y-4">
          {["Log activity", "Timeline"].map((title) => (
            <section key={title} className="rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
              <h2 className="text-sm font-semibold">{title}</h2>
              <RowsSkeleton />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
