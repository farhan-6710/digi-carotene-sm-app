import { useLocation, useNavigate, useParams } from "react-router";

import { TaskDetailContent } from "@/features/tasks-management/components/TaskDetailContent";
import { useTaskDetail } from "@/features/tasks-management/hooks/useTaskDetail";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageHeader } from "@/shared/components/PageHeader";
import { TASKS_MANAGEMENT_PATH } from "@/features/tasks-management/constants/routes";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function TaskDetailPage() {
  const { taskId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const {
    task, messages, teamMemberId, canEdit, isLoading, error, reload,
    chat, chatParticipants, chatSubtasks, openEditDialog, dialog,
  } = useTaskDetail(taskId);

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
