import { useParams } from "react-router";

import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { useClientSubtaskDetailQuery } from "@/hooks/client-portal/useClientSubtaskDetailQuery";
import { SubtaskDetailSummary } from "@/components/tasks/SubtaskDetailSummary";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { BackLinkButton } from "@/components/shared/BackLinkButton";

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
