import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubtaskDetailSummary } from "@/components/tasks/SubtaskDetailSummary";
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

  if (subtaskQuery.isPending) return <DetailPageSkeleton back={back} />;

  if (subtask?.parent?.id !== taskId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Subtask" description="Subtask details." back={back} />
        <ErrorBanner message={error ?? "Subtask not found."} onRetry={error ? reload : undefined} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={subtask.title}
        description="Review this subtask and its requirements."
        back={back}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <div className="mx-auto w-full max-w-2xl">
        <SubtaskDetailSummary subtask={subtask} />
      </div>
    </PageContent>
  );
}
