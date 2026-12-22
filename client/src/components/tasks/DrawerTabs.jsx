import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASK_DETAILS_TAB, TASK_DRAWER_TABS } from "@/constants/tasks/taskDrawer";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTaskAttachments } from "@/hooks/tasks/useTaskAttachments";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { useTaskCommentReads } from "@/hooks/tasks/useTaskCommentReads";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

const NONE = [];

// Comments and Activity (and, in the drawer, Details first) under one segmented switch.
// The chat is prepared here and not in its tab, so a draft stays when the tab changes
export function DrawerTabs({ task, details }) {
  const { teamMemberId } = useAuth();
  const [tab, setTab] = useState(details ? "details" : "comments");

  // Fetch the comments, still straight from Supabase, and the subtasks, which a comment can mention
  const commentsQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
  });
  const subtasksQuery = useQuery({ queryKey: QUERY_KEYS.SUBTASKS(task.id), queryFn: () => fetchSubtasks(task.id) });
  const messages = commentsQuery.data ?? NONE;

  const { threadProps } = useTaskChat({ task, reload: commentsQuery.refetch });
  const files = useTaskAttachments(task.id, messages.length);
  const firstUnreadId = useTaskCommentReads({
    taskId: task.id,
    teamMemberId,
    messages,
    enabled: tab === "comments" && commentsQuery.isSuccess,
  });

  // The number of comments is only there once they are loaded
  const tabs = TASK_DRAWER_TABS.map((item) =>
    item.id === "comments" ? { ...item, count: commentsQuery.data?.length } : item,
  );

  return (
    <div className="space-y-3">
      <SegmentedControl
        label="Task sections"
        items={details ? [TASK_DETAILS_TAB, ...tabs] : tabs}
        value={tab}
        onChange={setTab}
      />
      {tab === "details" ? details : null}
      {tab === "comments" && commentsQuery.isError ? (
        <ErrorBanner message={commentsQuery.error.message} onRetry={() => void commentsQuery.refetch()} />
      ) : null}
      {tab === "comments" && commentsQuery.isPending ? <RowsSkeleton rows={4} /> : null}
      {tab === "comments" && commentsQuery.data ? (
        <TaskChat
          messages={messages}
          currentTeamMemberId={teamMemberId}
          subtasks={subtasksQuery.data ?? NONE}
          {...threadProps}
          onRefresh={() => void commentsQuery.refetch()}
          isRefreshing={commentsQuery.isRefetching}
          scrollToCommentId={firstUnreadId}
          attachments={files.attachments}
        />
      ) : null}
      {tab === "activity" ? <TaskActivityList taskId={task.id} version={task.version} /> : null}
    </div>
  );
}
