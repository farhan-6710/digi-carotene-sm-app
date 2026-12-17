import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";
import type { TaskFormValues } from "@/features/tasks-management/utils/taskFormUtils";
import type { TaskDialogFieldsProps } from "@/features/tasks-management/types/taskDialogFields";

export type SubtaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: SubtaskFormValues;
  allowedMemberIds: string[];
  allowedClientIds: string[];
  currentTeamMemberId?: string | null;
  currentClientId?: string | null;
  onFieldChange: <K extends keyof SubtaskFormValues>(
    field: K,
    value: SubtaskFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type TaskDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: TaskFormValues;
  currentTeamMemberId?: string | null;
  onFieldChange: <K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type TaskOverdueConfirmProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export type TaskDialogMetaFieldsProps = Pick<
  TaskDialogFieldsProps,
  "isSaving" | "values" | "onFieldChange"
>;

export type TaskDialogFooterProps = {
  isEditing: boolean;
  isSaving: boolean;
  canSave: boolean;
  showDelete: boolean;
  onDeleteClick: () => void;
  onSave: () => void;
};
