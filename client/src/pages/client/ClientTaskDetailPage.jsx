import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { ClientTaskFacts } from "@/components/client-portal/ClientTaskFacts";
import { ClientTaskWaiting } from "@/components/client-portal/ClientTaskWaiting";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskComments } from "@/components/tasks/TaskComments";
import { buildClientSubtaskDetailPath, CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalTaskRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

const back = { to: CLIENT_TASKS_PATH, label: "Back to tasks" };

// One task in the client portal, view only, with its comments and subtasks
export function ClientTaskDetailPage() {
  const { taskId } = useParams();

  // Fetch the task using the tasks API
  const taskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(taskId), queryFn: () => fetchTask(taskId) });
  const task = taskQuery.data;
  const error = taskQuery.error?.message;
  const reload = () => void taskQuery.refetch();

  if (taskQuery.isPending) return <DetailPageSkeleton back={back} hasFacts={false} />;

  // A subtask has its own page
  if (!task || task.parent) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Task" back={back} />
        <ErrorBanner message={error ?? "Task not found."} onRetry={error ? reload : undefined} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader heading={task.title} back={back} />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <ClientTaskWaiting task={task}>Write your answer in the comments below.</ClientTaskWaiting>
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:items-stretch">
        <ClientTaskFacts task={task} />
        {/* key: a draft belongs to one task */}
        <FadeIn>
          <TaskComments key={task.id} task={task} />
        </FadeIn>
      </div>
      <FadeIn className="empty:hidden">
        <SubtasksSection
          readOnly
          parentTask={task}
          buildPath={(subtask) => buildClientSubtaskDetailPath(task.id, subtask.id)}
        />
      </FadeIn>
    </PageContent>
  );
}
