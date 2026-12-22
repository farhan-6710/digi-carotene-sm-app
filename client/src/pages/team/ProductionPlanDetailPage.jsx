import { useLocation, useNavigate, useParams } from "react-router";

import { MoveContentsToProjectDialog } from "@/components/production-plans/MoveContentsToProjectDialog";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanDetailActions } from "@/components/production-plans/ProductionPlanDetailActions";
import { ProductionPlanDialog } from "@/components/production-plans/ProductionPlanDialog";
import { ProductionPlanSummaryCard } from "@/components/production-plans/ProductionPlanSummaryCard";
import { PRODUCTION_PLANNER_PATH } from "@/constants/routes/productionPlansRoutes";
import { useProductionPlanDetailPage } from "@/hooks/production-plans/useProductionPlanDetailPage";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { navigateBackOrFallback } from "@/utils/shared/navigateBackOrFallback";

const backButton = <BackLinkButton to={PRODUCTION_PLANNER_PATH} label="Back to plans" />;

export function ProductionPlanDetailPage() {
  const { planId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const page = useProductionPlanDetailPage(planId);
  const { plan, move, draft, contentActions } = page;
  const { openEditDialog, dialog } = page.planDialog;

  if (page.isLoading) return <DetailPageLoading backButton={backButton} />;

  if (!plan) {
    return (
      <section className="space-y-4">
        <PageHeader backButton={backButton} />
        <ErrorBanner message={page.error ?? "Production plan not found."} />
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
            canEditPlan={page.canEditPlan}
            canAddContent={page.canEditContent}
            canShare={page.canShare}
            onEditPlan={() => openEditDialog(plan)}
            onAddContent={draft.startDraft}
          />
        }
      />

      {page.error ? <ErrorBanner message={page.error} /> : null}

      <ProductionPlanSummaryCard plan={plan} />

      <ProductionPlanContentsList
        contents={page.contents}
        isLoading={false}
        canEdit={page.canEditContent}
        canEditManagerApproval={page.canEditManagerApproval}
        canEditShootInchargeApproval={page.canEditShootInchargeApproval}
        canEditClientApproval={page.canEditManagerApproval}
        canEditShootCompleted={page.canEditShootCompleted}
        canMoveToPosts={page.canMoveToPosts}
        selectedContentIds={move.selectedIds}
        onToggleContentSelected={move.toggleContentSelected}
        onToggleSelectAllEligible={move.toggleSelectAllEligible}
        onOpenMoveTo={() => void move.openMoveTo()}
        draftContent={draft.draftContent}
        draftFocusKey={draft.draftFocusKey}
        onSave={contentActions.saveContent}
        onDuplicate={contentActions.duplicateContent}
        onDelete={contentActions.deleteContent}
        onDiscardDraft={draft.discardDraft}
      />

      <MoveContentsToProjectDialog
        open={move.moveOpen}
        onOpenChange={move.setMoveOpen}
        selectedCount={move.selectedIds.length}
        projects={move.projects}
        isLoadingProjects={move.isLoadingProjects}
        isMoving={move.isMoving}
        onConfirm={(projectId) => void move.moveToProject(projectId)}
      />

      {page.canEditPlan ? (
        <ProductionPlanDialog
          {...dialog}
          onDelete={
            dialog.onDelete
              ? async () => {
                  await dialog.onDelete?.();
                  navigateBackOrFallback(navigate, location, PRODUCTION_PLANNER_PATH);
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}
