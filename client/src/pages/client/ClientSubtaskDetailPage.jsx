import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PageContent } from "@/components/layout/PageContent";
import { BackLinkButton } from "@/components/shared/BackLinkButton";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageHeader } from "@/components/shared/PageHeader";
import { SubtaskDetailSummary } from "@/components/tasks/SubtaskDetailSummary";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

// One subtask in the client portal, view only
export function ClientSubtaskDetailPage() {
  const { taskId, subtaskId } = useParams();
  const backButton = <BackLinkButton to={buildClientTaskDetailPath(taskId)} label="Back to task" />;

  // Fetch the subtask using the tasks API. A subtask is a task too, and comes with the title of the task above it
  const subtaskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(subtaskId), queryFn: () => fetchTask(subtaskId) });
  const subtask = subtaskQuery.data;
  const error = subtaskQuery.error?.message;
  const reload = () => void subtaskQuery.refetch();

  if (subtaskQuery.isPending) return <DetailPageLoading backButton={backButton} />;

  if (subtask?.parent?.id !== taskId) {
    return (
      <section className="space-y-4">
        <PageHeader heading="Subtask" description="Subtask details." backButton={backButton} />
        <ErrorBanner message={error ?? "Subtask not found."} onRetry={error ? reload : undefined} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={subtask.title}
        description="Review this subtask and its requirements."
        backButton={backButton}
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <div className="mx-auto w-full max-w-2xl">
        <SubtaskDetailSummary subtask={subtask} />
      </div>
    </PageContent>
  );
}
