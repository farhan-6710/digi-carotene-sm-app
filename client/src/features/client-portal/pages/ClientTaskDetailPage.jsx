import { useMemo } from "react";
import { useParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import {
  buildClientSubtaskDetailPath,
  CLIENT_TASKS_PATH,
} from "@/features/client-portal/constants/taskRoutes";
import { useClientTaskDetailQuery } from "@/features/client-portal/hooks/useClientTaskDetailQuery";
import { SubtasksSection } from "@/features/tasks-management/components/SubtasksSection";
import { TaskChat } from "@/features/tasks-management/components/TaskChat";
import { TaskDetailSummary } from "@/features/tasks-management/components/TaskDetailSummary";
import { useTaskChat } from "@/features/tasks-management/hooks/useTaskChat";
import { useSubtasksQuery } from "@/features/tasks-management/hooks/useSubtasksQuery";
import { buildTaskChatParticipants } from "@/features/tasks-management/utils/taskChatParticipantsUtils";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { BRAND } from "@/shared/constants/brand";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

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
