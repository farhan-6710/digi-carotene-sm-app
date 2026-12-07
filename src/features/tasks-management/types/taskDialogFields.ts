import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";
import type { TaskFormValues } from "@/features/tasks-management/utils/taskFormUtils";

export type SubtaskDialogFieldsProps = {
  open: boolean;
  isEditing: boolean;
  isSaving: boolean;
  values: SubtaskFormValues;
  allowedMemberIds: string[];
  allowedClientIds: string[];
  myselfKey: string | null;
  canAssignMyself: boolean;
  onFieldChange: <K extends keyof SubtaskFormValues>(
    field: K,
    value: SubtaskFormValues[K],
  ) => void;
};

export type TaskDialogFieldsProps = {
  open: boolean;
  isEditing: boolean;
  isSaving: boolean;
  values: TaskFormValues;
  projectMemberIds: string[] | null;
  projectClientId: string | null;
  myselfKey: string | null;
  canAssignMyself: boolean;
  onFieldChange: <K extends keyof TaskFormValues>(
    field: K,
    value: TaskFormValues[K],
  ) => void;
};
