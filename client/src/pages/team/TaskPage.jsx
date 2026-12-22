import { useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { OpenTask } from "@/components/tasks/OpenTask";
import { TASKS_MANAGEMENT_PATH } from "@/constants/routes/tasksRoutes";

// The page of a task or subtask. /tasks/:taskId takes a key (DC-12) or an id, and old subtask addresses land here too
export function TaskPage() {
  const { taskId, subtaskId } = useParams();
  const navigate = useNavigate();

  return (
    <PageContent>
      <BackLinkButton to={TASKS_MANAGEMENT_PATH} label="Back to tasks" />
      <OpenTask
        idOrKey={subtaskId ?? taskId}
        onDeleted={() => void navigate(TASKS_MANAGEMENT_PATH, { replace: true })}
      />
    </PageContent>
  );
}
