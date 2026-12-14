import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

export type UseTaskDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseSubtaskDialogOptions = {
  parentTaskId: string;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseSubtaskDialogSaveOptions = {
  values: SubtaskFormValues;
  editingId: string | null;
  parentTaskId: string;
  teamMemberId: string | null;
  setError: (message: string | null) => void;
  runSave: (run: () => Promise<string>) => Promise<unknown>;
};
