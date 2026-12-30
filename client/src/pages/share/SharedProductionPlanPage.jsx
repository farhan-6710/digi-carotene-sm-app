import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanDetail } from "@/components/production-plans/ProductionPlanDetail";
import { ShareLayout } from "@/components/share/ShareLayout";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { fetchSharedPlan } from "@/services/share/shareService";
import { GUEST_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";

// A production plan for a guest with a share link: the shoot, how far it is and its contents, view only
export function SharedProductionPlanPage() {
  const { token } = useParams();

  // Fetch the plan with its contents and the organisation that shares it
  const shared = useQuery({
    queryKey: QUERY_KEYS.SHARED_PLAN(token),
    queryFn: () => fetchSharedPlan(token),
  });
  usePageInfo(shared.data?.plan.plan_name ?? "Shared production plan", { siteName: shared.data?.organisation?.organisation_name ?? "" });

  return (
    <ShareLayout shared={shared} heading="Shared production plan">
      {shared.data ? (
        <PageContent className="space-y-5">
          <ProductionPlanDetail
            plan={shared.data.plan}
            contents={shared.data.contents}
            access={GUEST_PLAN_ACCESS}
            eyebrow="Production plan"
            error={shared.error?.message}
            onRetry={() => void shared.refetch()}
          />
        </PageContent>
      ) : null}
    </ShareLayout>
  );
}
