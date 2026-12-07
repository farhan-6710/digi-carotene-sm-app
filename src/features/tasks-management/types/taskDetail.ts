import type { ChatThreadProps } from "@/features/chat/types/chatThread";
import type { Location, NavigateFunction } from "react-router";

import type {
  TaskChatParticipant,
  TaskChatSubtaskOption,
} from "@/features/tasks-management/types/taskChat";
import type { TaskDialogProps } from "@/features/tasks-management/types/taskDialog";
import type { Task, TaskMessage } from "@/features/tasks-management/types/types";

export type TaskDetailContentProps = {
  task: Task;
  messages: TaskMessage[];
  chatParticipants: TaskChatParticipant[];
  chatSubtasks: TaskChatSubtaskOption[];
  teamMemberId: string | null;
  canEdit: boolean;
  isLoading: boolean;
  error: string | null;
  /** TaskChat props from `useTaskChat`. */
  chatThreadProps: ChatThreadProps;
  dialog: TaskDialogProps;
  openEditDialog: (task: Task) => void;
  reload: () => Promise<void>;
  navigate: NavigateFunction;
  location: Location;
};
