import type { Task } from "@/features/tasks-management/types/types";
import type { SubtaskFormValues } from "@/features/tasks-management/utils/subtaskFormUtils";

export type UseTaskDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseSubtaskDialogOptions = {
  parentTask: Task | null;
  parentTaskId: string;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type UseSubtaskDialogSaveOptions = {
  values: SubtaskFormValues;
  editingId: string | null;
  statusOnly: boolean;
  parentTaskId: string;
  teamMemberId: string | null;
  clientId: string | null;
  setError: (message: string | null) => void;
  runSave: (run: () => Promise<string>) => Promise<unknown>;
};
