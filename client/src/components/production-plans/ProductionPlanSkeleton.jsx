import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { BackLink } from "@/components/shared/BackLink";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { StatsCards } from "@/components/shared/StatsCards";

// Only its shape is seen, never its words
const SAMPLE_PLAN = {
  shoot_date: "2026-01-01",
  reels_count: 4,
  images_count: 6,
  carousels_count: 2,
  manager: { member_name: "Name of manager" },
  shoot_incharge: { member_name: "Name of incharge" },
  clients: { client_name: "Name of client" },
};

// The page of a production plan while it loads: the link back works, the facts, numbers and contents shimmer
export function ProductionPlanSkeleton({ back }) {
  return (
    <PageContent>
      <div className="space-y-2">
        <BackLink {...back} />
        <LoadingSkeleton>
          <PageHeader heading="Name of the plan" />
        </LoadingSkeleton>
      </div>
      <LoadingSkeleton>
        <ProductionPlanSummaryCard plan={SAMPLE_PLAN} />
      </LoadingSkeleton>
      <StatsCards cards={[]} isLoading />
      <div className="rounded-xl border bg-card px-6 py-2">
        <RowsSkeleton rows={5} />
      </div>
    </PageContent>
  );
}
