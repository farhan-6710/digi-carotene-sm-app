import type { ProductionPlan } from "@/features/production-planner/types/types";

export type ProductionPlanDetailActionsProps = {
  plan: ProductionPlan;
  canEditPlan: boolean;
  canAddContent: boolean;
  canShare: boolean;
  onEditPlan: () => void;
  onAddContent: () => void;
};
