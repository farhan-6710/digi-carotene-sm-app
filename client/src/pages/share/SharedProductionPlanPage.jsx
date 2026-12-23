import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { SharedContents } from "@/components/share/SharedContents";
import { SharedPageSkeleton } from "@/components/share/SharedPageSkeleton";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatsCards } from "@/components/shared/StatsCards";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedPlan } from "@/services/share/shareService";
import { buildSharedContentCards } from "@/utils/share/sharedNumbers";

// A production plan for a guest with a share link: its facts, numbers and contents, view only
export function SharedProductionPlanPage() {
  const { token } = useParams();

  // Fetch the plan with its contents
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PLAN(token),
    queryFn: () => fetchSharedPlan(token),
  });
  const error = shared.error?.message;
  const reload = () => void shared.refetch();
  usePageInfo(shared.data?.plan.plan_name ?? "Shared production plan");

  if (shared.isPending) return <SharedPageSkeleton />;

  if (!shared.data && !error) return <ShareLinkNotValid />;
  if (!shared.data) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared production plan" />
        <ErrorBanner message={error} onRetry={reload} />
      </section>
    );
  }

  const { plan, contents } = shared.data;

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        description="What we want to shoot, and how far each content is. You can read everything here, but not change it."
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProductionPlanSummaryCard plan={plan} />
      <StatsCards cards={buildSharedContentCards(contents)} />
      <SharedContents plan={plan} contents={contents} />
    </PageContent>
  );
}
