import { SubtaskDialog } from "@/features/tasks-management/components/SubtaskDialog";
import { useTaskSubtaskAssigneeScope } from "@/features/tasks-management/hooks/useTaskSubtaskAssigneeScope";
import type { SubtaskEditDialogProps } from "@/features/tasks-management/types/taskDrawer";

export function SubtaskEditDialog({ parentTask, dialog }: SubtaskEditDialogProps) {
  const { allowedMemberIds, allowedClientIds } = useTaskSubtaskAssigneeScope(parentTask);

  return <SubtaskDialog {...dialog} allowedMemberIds={allowedMemberIds} allowedClientIds={allowedClientIds} />;
}
