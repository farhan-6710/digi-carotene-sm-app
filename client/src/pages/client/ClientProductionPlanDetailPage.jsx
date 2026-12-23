import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { ClientPlanHelp } from "@/components/client-portal/ClientPlanHelp";
import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENT_PLANS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchProductionPlan } from "@/services/production-plans/productionPlansService";
import { CLIENT_PLAN_ACCESS } from "@/utils/production-plans/planAccess";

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

  if (planQuery.isPending) return <DetailPageSkeleton back={back} hasNumbers />;

  if (!plan || !clientId || plan.client_id !== clientId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Production plan" back={back} />
        <ErrorBanner message={error ?? "Production plan not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        description={<ClientPlanHelp />}
        back={back}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProductionPlanSummaryCard plan={plan} />
      <ProductionPlanContentsList plan={plan} contents={plan.contents} access={CLIENT_PLAN_ACCESS} />
    </PageContent>
  );
}
