import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanDetail } from "@/components/production-plans/ProductionPlanDetail";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENT_PLANS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProductionPlan } from "@/services/production-plans/productionPlansService";
import { CLIENT_PLAN_ACCESS } from "@/utils/production-plans/productionPlanAccess";

const back = { to: CLIENT_PLANS_PATH, label: "Back to plans" };

// One production plan of the client, who can change only the client approval of its contents
export function ClientProductionPlanDetailPage() {
  const { planId } = useParams();
  const { clientId } = useAuth();

  // Fetch the plan with its contents
  const planQuery = useQuery({
    queryKey: QUERY_KEYS.PRODUCTION_PLAN(planId),
    queryFn: () => fetchProductionPlan(planId),
  });
  const plan = planQuery.data;
  const error = planQuery.error?.message;
  const reload = () => void planQuery.refetch();

  if (planQuery.isPending) return <DetailPageSkeleton back={back} hasPicture />;

  if (!plan || !clientId || plan.client_id !== clientId) {
    return (
      <PageContent>
        <PageHeader heading="Production plan" back={back} />
        <DetailPageProblem error={planQuery.error} name="production plan" onRetry={reload} />
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      <ProductionPlanDetail
        plan={plan}
        contents={plan.contents}
        access={CLIENT_PLAN_ACCESS}
        back={back}
        eyebrow="Production plan"
        error={error}
        onRetry={reload}
      />
    </PageContent>
  );
}
