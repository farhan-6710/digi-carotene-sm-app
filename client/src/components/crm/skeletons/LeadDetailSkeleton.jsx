import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { LeadDetailHeader } from "@/components/crm/LeadDetailHeader";
import { LeadDetailSidebar } from "@/components/crm/LeadDetailSidebar";
import { SKELETON_LEADS } from "@/constants/crm/skeletons";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const noop = () => {};
const lead = SKELETON_LEADS[0];

/** Same grid as the lead page: header, contact and deal cards, activity and timeline. */
export function LeadDetailSkeleton() {
  return (
    <div className="space-y-4">
      <LoadingSkeleton>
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
      </LoadingSkeleton>
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 lg:order-last">
          <LoadingSkeleton>
            <LeadDetailSidebar lead={lead} entries={[]} canClose={false} onCloseEntry={noop} />
          </LoadingSkeleton>
        </div>
        <div className="min-w-0 space-y-4">
          {["Log activity", "Timeline"].map((title) => (
            <section key={title} className="rounded-xl border border-border bg-card shadow-xs">
              <h2 className="border-b border-border px-4 py-3 text-sm font-semibold sm:px-5">{title}</h2>
              <div className="p-4 sm:p-5">
                <RowsSkeleton />
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
