import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanContentsSection } from "@/components/production-plans/ProductionPlanContentsSection";
import { ProductionPlanDetailActions } from "@/components/production-plans/ProductionPlanDetailActions";
import { ProductionPlanFormDialog } from "@/components/production-plans/ProductionPlanFormDialog";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { PRODUCTION_PLANNER_PATH } from "@/constants/routes/productionPlansRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useDraftPlanContent } from "@/hooks/production-plans/useDraftPlanContent";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchProductionPlanById } from "@/services/production-plans/productionPlansService";
import { canGenerateShareLink } from "@/utils/share/shareAccess";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";

const backButton = <BackLinkButton to={PRODUCTION_PLANNER_PATH} label="Back to plans" />;

// A production plan: its details and its contents
export function ProductionPlanDetailPage() {
  const { planId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { can } = usePermissions();
  const { teamRole, teamMemberId } = useAuth();
  const canEditPlan = can("productionPlans.update");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const draft = useDraftPlanContent(planId);

  // Fetch the plan with its contents
  const planQuery = useQuery({
    queryKey: QUERY_KEYS.PRODUCTION_PLAN(planId),
    queryFn: () => fetchProductionPlanById(planId),
  });
  const plan = planQuery.data;
  const error = planQuery.error?.message;
  const reload = () => void planQuery.refetch();

  if (planQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (!plan) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={error ?? "Production plan not found."} onRetry={reload} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        description="Review plan details and manage individual content with approval status."
        backButton={backButton}
        actions={
          <ProductionPlanDetailActions
            plan={plan}
            canEditPlan={canEditPlan}
            canShare={canGenerateShareLink(teamRole, teamMemberId, plan.manager_id)}
            onEditPlan={() => setIsFormOpen(true)}
            onAddContent={draft.startDraft}
          />
        }
      />

      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}

      <ProductionPlanSummaryCard plan={plan} />
      <ProductionPlanContentsSection plan={plan} draft={draft} />

      {canEditPlan ? (
        <ProductionPlanFormDialog
          plan={plan}
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          onDeleted={() => navigateBackOrFallback(navigate, location, PRODUCTION_PLANNER_PATH)}
        />
      ) : null}
    </PageContent>
  );
}
