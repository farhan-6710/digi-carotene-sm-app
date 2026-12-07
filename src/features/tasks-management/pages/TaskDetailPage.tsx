import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TaskDetailContent } from "@/features/tasks-management/components/TaskDetailContent";
import { useTaskChat } from "@/features/tasks-management/hooks/useTaskChat";
import { useTaskDetailQuery } from "@/features/tasks-management/hooks/useTaskDetailQuery";
import { useTaskDialog } from "@/features/tasks-management/hooks/useTaskDialog";
import { useSubtasksQuery } from "@/features/tasks-management/hooks/useSubtasksQuery";
import { canEditTaskAccess } from "@/features/tasks-management/utils/taskAccessUtils";
import { buildTaskChatParticipants } from "@/features/tasks-management/utils/taskChatParticipantsUtils";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageHeader } from "@/shared/components/PageHeader";
import { TASKS_MANAGEMENT_PATH } from "@/features/tasks-management/constants/routes";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamMemberId, teamRole } = useAuth();
  const { task, messages, adminMembers, isLoading, error, setError, reload } =
    useTaskDetailQuery(taskId);
  const { subtasks } = useSubtasksQuery(taskId);
  const { openEditDialog, dialog } = useTaskDialog({ reload, setError });
  const chatParticipants = useMemo(
    () => (task ? buildTaskChatParticipants(task, { admins: adminMembers }) : []),
    [adminMembers, task],
  );
  const chatSubtasks = useMemo(
    () => subtasks.map((subtask) => ({ id: subtask.id, title: subtask.title })),
    [subtasks],
  );
  const chat = useTaskChat({ taskId, chatParticipants, reload, setError });
  const canEdit = task
    ? canEditTaskAccess({ task, teamRole, teamMemberId })
    : false;

  if (isLoading && !task) {
    return <DetailPageLoading backButton={<BackLinkButton to={TASKS_MANAGEMENT_PATH} label="Back to tasks" />} />;
  }

  if (!task) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Task"
          description="Task details and chat."
          backButton={<BackLinkButton to={TASKS_MANAGEMENT_PATH} label="Back to tasks" />}
        />
        <ErrorBanner message={error ?? "Task not found."} />
      </section>
    );
  }

  return (
    <TaskDetailContent
      task={task}
      messages={messages}
      chatParticipants={chatParticipants}
      chatSubtasks={chatSubtasks}
      teamMemberId={teamMemberId}
      canEdit={canEdit}
      isLoading={isLoading}
      error={error}
      chatThreadProps={chat.threadProps}
      dialog={dialog}
      openEditDialog={openEditDialog}
      reload={reload}
      navigate={navigate}
      location={location}
    />
  );
}
