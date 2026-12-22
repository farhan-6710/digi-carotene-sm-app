import { SubtaskDialog } from "@/features/tasks-management/components/SubtaskDialog";
import { useTaskSubtaskAssigneeScope } from "@/features/tasks-management/hooks/useTaskSubtaskAssigneeScope";

export function SubtaskEditDialog({ parentTask, dialog }) {
  const { allowedMemberIds, allowedClientIds } = useTaskSubtaskAssigneeScope(parentTask);

  return <SubtaskDialog {...dialog} allowedMemberIds={allowedMemberIds} allowedClientIds={allowedClientIds} />;
}
