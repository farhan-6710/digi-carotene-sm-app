import { useLocation, useNavigate, useParams } from "react-router";

import { MoveContentsToProjectDialog } from "@/features/production-planner/components/MoveContentsToProjectDialog";
import { ProductionPlanContentsList } from "@/features/production-planner/components/ProductionPlanContentsList";
import { ProductionPlanDetailActions } from "@/features/production-planner/components/ProductionPlanDetailActions";
import { ProductionPlanDialog } from "@/features/production-planner/components/ProductionPlanDialog";
import { ProductionPlanSummaryCard } from "@/features/production-planner/components/ProductionPlanSummaryCard";
import { PRODUCTION_PLANNER_PATH } from "@/features/production-planner/constants/routes";
import { useProductionPlanDetailPage } from "@/features/production-planner/hooks/useProductionPlanDetailPage";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";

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
