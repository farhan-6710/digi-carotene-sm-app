import { useState } from "react";
import { useNavigate, useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { BackLink } from "@/components/shared/BackLink";
import { FadeIn } from "@/components/shared/FadeIn";
import { OpenTask } from "@/components/tasks/open-task/OpenTask";
import { OpenTaskForm } from "@/components/tasks/open-task/OpenTaskForm";
import { useIsSamePage } from "@/hooks/shared/useIsSamePage";
import { buildTaskDetailPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";

const BACK_LABEL = "Back to tasks";

// The page of a task or subtask. /tasks/:taskId takes a key (DC-12) or an id, and old subtask addresses land here too
export function TaskPage() {
  const { taskId, subtaskId } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const isSameBackLink = useIsSamePage(BACK_LABEL);

  // After a subtask is deleted its task opens, after a task the list
  const leave = (task) => void navigate(task.parent ? buildTaskDetailPath(task.parent.key) : TASKS_PATH, { replace: true });

  return (
    <PageContent>
      <div className="space-y-controls">
        <FadeIn kind="heading" isStill={isSameBackLink}>
          <BackLink to={TASKS_PATH} label={BACK_LABEL} />
        </FadeIn>
        <OpenTask idOrKey={subtaskId ?? taskId} onOpenForm={setForm} onDeleted={leave} />
      </div>
      {form ? <OpenTaskForm form={form} onClose={() => setForm(null)} /> : null}
    </PageContent>
  );
}
