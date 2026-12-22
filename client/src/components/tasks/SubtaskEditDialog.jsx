import { SubtaskDialog } from "@/components/tasks/SubtaskDialog";
import { useTaskSubtaskAssigneeScope } from "@/hooks/tasks/useTaskSubtaskAssigneeScope";

export function SubtaskEditDialog({ parentTask, dialog }) {
  const { allowedMemberIds, allowedClientIds } = useTaskSubtaskAssigneeScope(parentTask);

  return <SubtaskDialog {...dialog} allowedMemberIds={allowedMemberIds} allowedClientIds={allowedClientIds} />;
}
