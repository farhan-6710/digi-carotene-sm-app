import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchSharedPlan } from "@/services/share/shareService";

// A production plan for a guest with a share link: its details and contents, view only
export function SharedProductionPlanPage() {
  const { token } = useParams();

  // Fetch the plan with its contents
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PLAN(token),
    queryFn: () => fetchSharedPlan(token),
  });
  const error = shared.error?.message;
  const reload = () => void shared.refetch();

  if (shared.isPending) return <DetailPageSkeleton />;

  if (!shared.data) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared production plan" />
        {error ? <ErrorBanner message={error} onRetry={reload} /> : <ErrorBanner message="This share link is invalid." />}
      </section>
    );
  }

  const { plan, contents } = shared.data;

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        description="View-only production plan. Refresh the page to see the latest data."
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProductionPlanSummaryCard plan={plan} />
      <ProductionPlanContentsList
        contents={contents}
        canEdit={false}
        canEditManagerApproval={false}
        canEditShootInchargeApproval={false}
        canEditClientApproval={false}
        lockDetails
        showMutations={false}
        emptyMessage="No content in this plan yet."
      />
    </PageContent>
  );
}
