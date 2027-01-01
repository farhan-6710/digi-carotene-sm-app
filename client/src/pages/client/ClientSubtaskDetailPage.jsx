import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router";

import { ClientTaskFacts } from "@/components/client-portal/ClientTaskFacts";
import { ClientTaskHero } from "@/components/client-portal/ClientTaskHero";
import { PageContent } from "@/components/layout/PageContent";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { DetailPageProblem } from "@/components/shared/DetailPageProblem";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PageHeader } from "@/components/shared/PageHeader";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { TaskFiles } from "@/components/tasks/files/TaskFiles";
import { TaskDescription } from "@/components/tasks/open-task/TaskDescription";
import { Button } from "@/components/ui/button";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

// One subtask in the client portal, view only, with its files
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
      <PageContent>
        <PageHeader heading="Subtask" back={back} />
        <DetailPageProblem error={subtaskQuery.error} name="subtask" onRetry={reload} />
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      <ClientTaskHero
        task={subtask}
        back={back}
        eyebrow={
          <>
            Subtask of{" "}
            <Link to={back.to} className="text-primary hover:underline">
              {subtask.parent.title}
            </Link>
          </>
        }
        answerButton={
          // The comments are on the page of the task
          <Button asChild variant="primary">
            <Link to={back.to}>Answer on the task</Link>
          </Button>
        }
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <DetailColumns side={<ClientTaskFacts task={subtask} />}>
        <FadeIn className="empty:hidden">
          <TaskDescription description={subtask.description} />
        </FadeIn>
        <FadeIn>
          <TaskFiles task={subtask} />
        </FadeIn>
      </DetailColumns>
    </PageContent>
  );
}
