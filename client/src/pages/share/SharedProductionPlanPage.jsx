import { useParams } from "react-router";

import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { useSharedPlanQuery } from "@/hooks/share/useSharedPlanQuery";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";

export function SharedProductionPlanPage() {
  const { token = "" } = useParams();
  const { view, isLoading, error } = useSharedPlanQuery(token);

  if (isLoading) {
    return <DetailPageLoading />;
  }

  if (!view) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Shared production plan" />
        <ErrorBanner message={error ?? "This share link is invalid."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={view.plan.plan_name}
        description="View-only production plan. Refresh the page to see the latest data."
      />
      {error ? <ErrorBanner message={error} /> : null}
      <ProductionPlanSummaryCard plan={view.plan} />
      <ProductionPlanContentsList
        contents={view.contents}
        isLoading={false}
        canEdit={false}
        canEditManagerApproval={false}
        canEditShootInchargeApproval={false}
        canEditClientApproval={false}
        lockDetails
        showMutations={false}
        emptyMessage="No content in this plan yet."
        onSave={async () => undefined}
        onDuplicate={async () => undefined}
        onDelete={async () => undefined}
      />
    </PageContent>
  );
}
