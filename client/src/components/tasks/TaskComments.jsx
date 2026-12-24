import { useQuery } from "@tanstack/react-query";

import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CommentForm } from "@/components/tasks/CommentForm";
import { CommentThread } from "@/components/tasks/CommentThread";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTasksByKey } from "@/hooks/tasks/useTasksByKey";
import { createTaskComment, fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchAdminTeamMembers } from "@/services/team/teamMembersService";
import { getCommentDraft, keepCommentDraft } from "@/utils/tasks/commentDrafts";
import { getCommentPeople } from "@/utils/tasks/commentPeople";
import { groupCommentThreads } from "@/utils/tasks/taskCommentThreads";
import { keysInThreads } from "@/utils/tasks/taskKeyUtils";

const NONE = [];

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
  // Task keys are links to the team portal, so a client sees plain text
  const tasksByKey = useTasksByKey(teamMemberId ? keysInThreads(threads) : NONE);

  return (
    <section className="raised-card p-4 sm:p-5">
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
            <DataTableEmpty picture="no-messages" message="No comments yet. Write the first one." />
          ) : (
            <PagedList
              rows={threads}
              renderRow={(thread) => (
                <CommentThread
                  key={thread.root.id}
                  thread={thread}
                  taskId={task.id}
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
