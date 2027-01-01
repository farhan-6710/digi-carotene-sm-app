import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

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
import { SubtasksSection } from "@/components/tasks/subtasks/SubtasksSection";
import { TaskComments } from "@/components/tasks/comments/TaskComments";
import { TaskDescription } from "@/components/tasks/open-task/TaskDescription";
import { Button } from "@/components/ui/button";
import { buildClientSubtaskDetailPath, CLIENT_TASKS_PATH } from "@/constants/routes/clientPortalRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTask } from "@/services/tasks/taskPageService";

const back = { to: CLIENT_TASKS_PATH, label: "Back to tasks" };

// One task in the client portal, view only, with its subtasks, files and comments
export function ClientTaskDetailPage() {
  const { taskId } = useParams();
  const commentsRef = useRef(null);

  // Fetch the task using the tasks API
  const taskQuery = useQuery({ queryKey: QUERY_KEYS.TASK(taskId), queryFn: () => fetchTask(taskId) });
  const task = taskQuery.data;
  const error = taskQuery.error?.message;
  const reload = () => void taskQuery.refetch();

  // Go to the comments and put the cursor in the box
  function openAnswerBox() {
    commentsRef.current.scrollIntoView();
    commentsRef.current.querySelector("textarea")?.focus({ preventScroll: true });
  }

  if (taskQuery.isPending) return <DetailPageSkeleton back={back} />;

  // A subtask has its own page
  if (!task || task.parent) {
    return (
      <PageContent>
        <PageHeader heading="Task" back={back} />
        <DetailPageProblem error={taskQuery.error} name="task" onRetry={reload} />
      </PageContent>
    );
  }

  return (
    <PageContent className="space-y-5">
      <ClientTaskHero
        task={task}
        back={back}
        eyebrow={task.projects?.project_name}
        answerButton={
          <Button type="button" variant="primary" onClick={openAnswerBox}>
            Write your answer
          </Button>
        }
      />
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <DetailColumns side={<ClientTaskFacts task={task} />}>
        <FadeIn className="empty:hidden">
          <TaskDescription description={task.description} />
        </FadeIn>
        <FadeIn className="empty:hidden">
          <SubtasksSection
            readOnly
            parentTask={task}
            buildPath={(subtask) => buildClientSubtaskDetailPath(task.id, subtask.id)}
          />
        </FadeIn>
        <FadeIn>
          <TaskFiles task={task} />
        </FadeIn>
        <div ref={commentsRef} className="scroll-mt-5">
          <FadeIn>
            {/* key: a draft belongs to one task */}
            <TaskComments key={task.id} task={task} />
          </FadeIn>
        </div>
      </DetailColumns>
    </PageContent>
  );
}
