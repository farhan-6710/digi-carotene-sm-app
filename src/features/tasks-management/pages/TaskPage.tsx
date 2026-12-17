import { useNavigate, useParams } from "react-router";

import { SubtaskView } from "@/features/tasks-management/components/SubtaskView";
import { TaskView } from "@/features/tasks-management/components/TaskView";
import { TASKS_MANAGEMENT_PATH } from "@/features/tasks-management/constants/routes";
import { useTaskRef } from "@/features/tasks-management/hooks/useTaskRef";
import { BackLinkButton } from "@/shared/components/BackLinkButton";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { PageContent } from "@/shared/components/PageContent";

const noListToReload = async () => {};

/** `/tasks/:taskId` takes a key (`DC-12`) or an id; old subtask URLs land here too. */
export function TaskPage() {
  const { taskId = "", subtaskId } = useParams();
  const navigate = useNavigate();
  const { taskRef, isLoading, error } = useTaskRef(subtaskId ?? taskId);
  const leave = () => void navigate(TASKS_MANAGEMENT_PATH, { replace: true });

  return (
    <PageContent>
      <BackLinkButton to={TASKS_MANAGEMENT_PATH} label="Back to tasks" />
      {isLoading ? <RowsSkeleton rows={8} /> : null}
      {!isLoading && !taskRef ? <p className="text-muted-foreground">{error ?? "Task not found."}</p> : null}
      {!isLoading && taskRef?.parent_id ? (
        <SubtaskView
          key={taskRef.id} taskId={taskRef.id} parentId={taskRef.parent_id} taskKey={taskRef.key}
          onChanged={noListToReload} onDeleted={leave}
        />
      ) : null}
      {!isLoading && taskRef && !taskRef.parent_id ? (
        <TaskView key={taskRef.id} taskId={taskRef.id} taskKey={taskRef.key} onChanged={noListToReload} onDeleted={leave} />
      ) : null}
    </PageContent>
  );
}
