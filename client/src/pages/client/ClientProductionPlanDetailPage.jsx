import { useParams } from "react-router";

import { CLIENT_PRODUCTION_PLANNER_PATH } from "@/constants/routes/clientPortalRoutes";
import { useClientProductionPlanDetailQuery } from "@/hooks/client-portal/useClientProductionPlanDetailQuery";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { updateProductionPlanItem } from "@/services/production-plans/productionPlanItemsService";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { showToast } from "@/utils/shared/showToast";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

export function ClientProductionPlanDetailPage() {
  const { planId = "" } = useParams();
  const { plan, contents, isLoading, error, setError, reload } =
    useClientProductionPlanDetailQuery(planId);

  const handleSave = async (id, payload) => {
    try {
      await updateProductionPlanItem(id, {
        clientApproval: payload.clientApproval,
      });
      showToast("success", "Client approval updated.");
      await reload();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update approval.";
      setError(message);
      showToast("error", message);
      throw err;
    }
  };

  if (isLoading) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENT_PRODUCTION_PLANNER_PATH} label="Back to plans" />} />;
  }

  if (!plan) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={<BackLinkButton to={CLIENT_PRODUCTION_PLANNER_PATH} label="Back to plans" />} />
        <ErrorBanner message={error ?? "Production plan not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={plan.plan_name}
        description="Update Client approval on each content item. Other fields are view-only."
        backButton={<BackLinkButton to={CLIENT_PRODUCTION_PLANNER_PATH} label="Back to plans" />}
      />
      {error ? <ErrorBanner message={error} /> : null}
      <ProductionPlanSummaryCard plan={plan} />
      <ProductionPlanContentsList
        contents={contents}
        isLoading={false}
        canEdit
        canEditManagerApproval={false}
        canEditShootInchargeApproval={false}
        canEditClientApproval
        lockDetails
        showMutations={false}
        emptyMessage="No content in this plan yet."
        onSave={handleSave}
        onDuplicate={async () => undefined}
        onDelete={async () => undefined}
      />
    </PageContent>
  );
}
