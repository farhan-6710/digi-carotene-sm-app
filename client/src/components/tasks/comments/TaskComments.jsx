import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CommentForm } from "@/components/tasks/comments/CommentForm";
import { CommentThread } from "@/components/tasks/comments/CommentThread";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { createTaskComment, fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { findTasksByKey } from "@/services/tasks/taskPageService";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";
import { getCommentDraft, getCommentPeople, groupCommentThreads, keepCommentDraft } from "@/utils/tasks/taskComments";
import { keysInThreads } from "@/utils/tasks/taskKeys";

const NONE = [];
const NO_TASKS = {};
const byKey = (tasks) => Object.fromEntries(tasks.map((task) => [task.key, task]));

// The comments of a task, for the team and the client portal: the box to write one, then the newest first.
// note: who can read them
export function TaskComments({ task, note }) {
  const { teamMemberId, clientId } = useAuth();
  const draftKey = `${teamMemberId ?? clientId} ${task.id}`;

  // Fetch the comments, and again when the person comes back to the page
  const comments = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
    refetchOnWindowFocus: true,
  });
  // Fetch the admins, who can be mentioned on every task
  const { data: admins = NONE } = useQuery({ queryKey: QUERY_KEYS.ADMINS, queryFn: fetchAdminTeamMembers });

  const people = getCommentPeople(task, admins);
  const threads = groupCommentThreads(comments.data ?? NONE).toReversed();

  // Fetch the title and status of the tasks named in the comments: { "DC-12": task }. A key that is not in it stays a plain
  // link. Keys lead to the team portal, so a client sees plain text
  const keys = teamMemberId ? keysInThreads(threads) : NONE;
  const { data: tasksByKey = NO_TASKS } = useQuery({
    queryKey: QUERY_KEYS.TASK_KEYS(keys),
    queryFn: () => findTasksByKey(keys),
    select: byKey,
    enabled: keys.length > 0,
    placeholderData: keepPreviousData,
  });

  return (
    <section className="card-surface p-card">
      <h2 className="section-title">Comments</h2>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}

      {comments.isError ? (
        <div className="pt-3">
          <ErrorBanner message={comments.error.message} onRetry={() => void comments.refetch()} />
        </div>
      ) : null}
      {comments.isPending ? <RowsSkeleton rows={4} /> : null}

      {comments.data ? (
        <div className="space-y-2 pt-3">
          <CommentForm
            taskId={task.id}
            people={people}
            label="Write a comment, @ for a person…"
            saveLabel="Comment"
            savedMessage="Comment added."
            firstText={getCommentDraft(draftKey)}
            save={(data) => createTaskComment(task.id, data)}
            onTextChange={(text) => keepCommentDraft(draftKey, text)}
          />
          {threads.length === 0 ? (
            <p className="pt-1 text-muted-foreground">No comments yet. Write the first one.</p>
          ) : (
            <PagedList
              isInset
              rows={threads}
              renderRow={(thread) => (
                <CommentThread
                  key={thread.root.id}
                  thread={thread}
                  task={task}
                  people={people}
                  tasksByKey={teamMemberId ? tasksByKey : undefined}
                />
              )}
            />
          )}
        </div>
      ) : null}
    </section>
  );
}
