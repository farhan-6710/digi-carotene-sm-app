import { TaskActionModal } from "@/features/tasks-management/components/TaskActionModal";
import { useTaskActions } from "@/features/tasks-management/hooks/useTaskActions";
import type { TaskActionsProps } from "@/features/tasks-management/types/transitions";
import { Button } from "@/shared/ui/button";

export function TaskActions(props: TaskActionsProps) {
  const { actions, select, isSaving, modal } = useTaskActions(props);

  return (
    <>
      {actions.map((action, index) => (
        <Button
          key={action.id}
          type="button"
          variant={index === 0 && action.id !== "cancel" ? "default" : "outline"}
          disabled={isSaving}
          onClick={() => select(action)}
        >
          {action.label}
        </Button>
      ))}
      <TaskActionModal {...modal} />
    </>
  );
}
