import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { ClientTaskComments } from "@/components/client-portal/ClientTaskComments";
import { PageContent } from "@/components/layout/PageContent";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskDetailSummary } from "@/components/tasks/TaskDetailSummary";
import { buildClientSubtaskDetailPath, CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalTaskRoutes";
import { BRAND } from "@/constants/shared/brand";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

const backButton = <BackLinkButton to={CLIENT_TASKS_PATH} label="Back to tasks" />;

// One task in the client portal, view only, with its chat and subtasks
export function ClientTaskDetailPage() {
  const { taskId } = useParams();

  // Fetch the task using the tasks API
  const taskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(taskId), queryFn: () => fetchTask(taskId) });
  const task = taskQuery.data;
  const error = taskQuery.error?.message;
  const reload = () => void taskQuery.refetch();

  if (taskQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  // A subtask has its own page
  if (!task || task.parent) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Task" description="Task details and chat." backButton={backButton} />
        <ErrorBanner message={error ?? "Task not found."} onRetry={error ? reload : undefined} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={task.title}
        description={`Review this task and chat with the ${BRAND.name} team.`}
        backButton={backButton}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:items-stretch">
        <TaskDetailSummary task={task} />
        {/* key: a draft belongs to one task */}
        <ClientTaskComments key={task.id} task={task} />
      </div>
      <SubtasksSection
        readOnly
        parentTask={task}
        buildDetailPath={(subtaskId) => buildClientSubtaskDetailPath(task.id, subtaskId)}
      />
    </PageContent>
  );
}
