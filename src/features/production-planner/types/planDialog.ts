import type { ProductionPlanFormValues } from "@/features/production-planner/types/planForm";

export type ProductionPlanDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: ProductionPlanFormValues;
  onFieldChange: (field: keyof ProductionPlanFormValues, value: string) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type ProductionPlanDialogFieldsProps = Pick<ProductionPlanDialogProps, "values" | "onFieldChange"> & {
  disabled: boolean;
};

export type PlanSelectFieldProps = {
  label: string;
  className?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  isLoading: boolean;
  placeholder: string;
  listTitle: string;
  emptyMessage: string;
  disabled: boolean;
};
