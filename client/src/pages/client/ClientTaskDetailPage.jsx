import { useMemo } from "react";
import { useParams } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import {
  buildClientSubtaskDetailPath,
  CLIENT_TASKS_PATH,
} from "@/constants/routes/clientPortalTaskRoutes";
import { useClientTaskDetailQuery } from "@/hooks/client-portal/useClientTaskDetailQuery";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskChat } from "@/components/tasks/TaskChat";
import { TaskDetailSummary } from "@/components/tasks/TaskDetailSummary";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { useSubtasksQuery } from "@/hooks/tasks/useSubtasksQuery";
import { buildTaskChatParticipants } from "@/utils/tasks/taskChatParticipantsUtils";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BRAND } from "@/constants/shared/brand";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

export function ClientTaskDetailPage() {
  const { taskId = "" } = useParams();
  const { clientId } = useAuth();
  const { task, messages, adminMembers, isLoading, isRefreshing, error, setError, reload } =
    useClientTaskDetailQuery(taskId);
  const { subtasks } = useSubtasksQuery(taskId);
  const chatParticipants = useMemo(
    () => (task ? buildTaskChatParticipants(task, { admins: adminMembers }) : []),
    [adminMembers, task],
  );
  const chatSubtasks = useMemo(
    () => subtasks.map((subtask) => ({ id: subtask.id, title: subtask.title })),
    [subtasks],
  );
  const { threadProps } = useTaskChat({
    taskId,
    chatParticipants,
    reload,
    setError,
  });

  if (isLoading && !task) {
    return <DetailPageLoading backButton={<BackLinkButton to={CLIENT_TASKS_PATH} label="Back to tasks" />} />;
  }

  if (!task) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Task"
          description="Task details and chat."
          backButton={<BackLinkButton to={CLIENT_TASKS_PATH} label="Back to tasks" />}
        />
        <ErrorBanner message={error ?? "Task not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={task.title}
        description={`Review this task and chat with the ${BRAND.name} team.`}
        backButton={<BackLinkButton to={CLIENT_TASKS_PATH} label="Back to tasks" />}
      />
      {error ? <ErrorBanner message={error} /> : null}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:items-stretch">
        <TaskDetailSummary task={task} />
        <TaskChat
          messages={messages}
          currentTeamMemberId={null}
          currentClientId={clientId}
          chatParticipants={chatParticipants}
          subtasks={chatSubtasks}
          {...threadProps}
          onRefresh={() => void reload()}
          isRefreshing={isRefreshing}
        />
      </div>
      <SubtasksSection
        readOnly
        parentTask={task}
        buildDetailPath={(subtaskId) =>
          buildClientSubtaskDetailPath(task.id, subtaskId)
        }
      />
    </PageContent>
  );
}
