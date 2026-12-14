import { useParams } from "react-router";

import { buildClientTaskDetailPath } from "@/features/client-portal/constants/taskRoutes";
import { useClientSubtaskDetailQuery } from "@/features/client-portal/hooks/useClientSubtaskDetailQuery";
import { SubtaskDetailSummary } from "@/features/tasks-management/components/SubtaskDetailSummary";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function ClientSubtaskDetailPage() {
  const { taskId = "", subtaskId = "" } = useParams();
  const { parentTask, subtask, isLoading, error } = useClientSubtaskDetailQuery(taskId, subtaskId);

  const parentPath = buildClientTaskDetailPath(taskId);

  const backButton = (
    <BackLinkButton to={parentPath} label="Back to task" />
  );

  if (isLoading && !subtask) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!subtask || !parentTask) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Subtask"
          description="Subtask details."
          backButton={backButton}
        />
        <ErrorBanner message={error ?? "Subtask not found."} />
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
      {error ? <ErrorBanner message={error} /> : null}
      <div className="mx-auto w-full max-w-2xl">
        <SubtaskDetailSummary
          subtask={subtask}
          parentTaskTitle={parentTask.title}
        />
      </div>
    </PageContent>
  );
}
