import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { PlanView } from "@/components/production-plans/PlanView";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ShareLinkNotValid } from "@/components/share/ShareLinkNotValid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedPlan } from "@/services/share/shareService";
import { GUEST_PLAN_ACCESS } from "@/utils/production-plans/planAccess";

// A production plan for a guest with a share link: the shoot, how far it is and its contents, view only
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

  if (shared.isPending) return <DetailPageSkeleton hasPicture />;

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
    <PageContent className="space-y-5">
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <PlanView plan={plan} contents={contents} access={GUEST_PLAN_ACCESS} eyebrow="Production plan" />
    </PageContent>
  );
}
