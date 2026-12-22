import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { CLIENT_PRODUCTION_PLANNER_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { updatePlanContent } from "@/services/production-plans/planContentsService";
import { fetchProductionPlanById } from "@/services/production-plans/productionPlansService";
import { refreshProductionPlans } from "@/utils/production-plans/refreshProductionPlans";
import { showToast } from "@/utils/shared/showToast";

const backButton = <BackLinkButton to={CLIENT_PRODUCTION_PLANNER_PATH} label="Back to plans" />;

// One production plan of the client, who can change only the client approval of its contents
export function ClientProductionPlanDetailPage() {
  const { planId } = useParams();
  const { clientId } = useAuth();
  const queryClient = useQueryClient();

  // Fetch the plan with its contents
  const planQuery = useQuery({
    queryKey: QUERY_KEYS.PRODUCTION_PLAN(planId),
    queryFn: () => fetchProductionPlanById(planId),
  });
  const plan = planQuery.data;
  const error = planQuery.error?.message;
  const reload = () => void planQuery.refetch();

  // Save the client approval and wait until the plan is loaded again.
  // When it fails, the card gets the error too and shows the saved approval again
  const approvalMutation = useMutation({
    mutationFn: ({ content, data }) => updatePlanContent(content.id, { client_approval: data.client_approval }),
    onSuccess: () => {
      showToast("success", "Client approval updated.");
      return refreshProductionPlans(queryClient);
    },
    onError: (error) => showToast("error", error.message),
  });

  if (planQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (!plan || !clientId || plan.client_id !== clientId) {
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
        description="Update Client approval on each content item. Other fields are view-only."
        backButton={backButton}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ProductionPlanSummaryCard plan={plan} />
      <ProductionPlanContentsList
        contents={plan.contents}
        canEdit
        canEditManagerApproval={false}
        canEditShootInchargeApproval={false}
        canEditClientApproval
        lockDetails
        showMutations={false}
        emptyMessage="No content in this plan yet."
        onSave={(content, data) => approvalMutation.mutateAsync({ content, data })}
      />
    </PageContent>
  );
}
