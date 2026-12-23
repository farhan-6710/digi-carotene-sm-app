import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { ClientTaskFacts } from "@/components/client-portal/ClientTaskFacts";
import { ClientTaskWaiting } from "@/components/client-portal/ClientTaskWaiting";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

// One subtask in the client portal, view only
export function ClientSubtaskDetailPage() {
  const { taskId, subtaskId } = useParams();
  const back = { to: buildClientTaskDetailPath(taskId), label: "Back to task" };

  // Fetch the subtask using the tasks API. A subtask is a task too, and comes with the title of the task above it
  const subtaskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(subtaskId), queryFn: () => fetchTask(subtaskId) });
  const subtask = subtaskQuery.data;
  const error = subtaskQuery.error?.message;
  const reload = () => void subtaskQuery.refetch();

  if (subtaskQuery.isPending) return <DetailPageSkeleton back={back} hasFacts={false} />;

  if (subtask?.parent?.id !== taskId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Subtask" back={back} />
        <ErrorBanner message={error ?? "Subtask not found."} onRetry={error ? reload : undefined} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={subtask.title}
        description={
          <>
            A part of the task{" "}
            <Link to={back.to} className="text-primary hover:underline">
              {subtask.parent.title}
            </Link>
          </>
        }
        back={back}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <div className="max-w-2xl space-y-4">
        <ClientTaskWaiting task={subtask}>Open the task above and write your answer in its comments.</ClientTaskWaiting>
        <ClientTaskFacts task={subtask} />
      </div>
    </PageContent>
  );
}
