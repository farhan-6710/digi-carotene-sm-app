import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnce } from "@/components/shared/FadeInOnce";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASK_DETAILS_TAB, TASK_DETAIL_TABS } from "@/constants/tasks/taskDrawer";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLinkedMessage } from "@/hooks/chat/useLinkedMessage";
import { useMarkCommentsRead } from "@/hooks/tasks/useMarkCommentsRead";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { fetchTaskAttachments } from "@/services/tasks/taskAttachmentsService";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

const NONE = [];

// Comments and Activity (and, in the drawer, Details first) under one segmented switch.
// Nothing moves in the drawer, which slides in itself.
// The chat is prepared here and not in its tab, so a draft stays when the tab changes
export function TaskDetailTabs({ task, isDrawer = false, details }) {
  const { teamMemberId } = useAuth();
  const [tab, setTab] = useState(details ? "details" : "comments");

  // Fetch the comments, their files and the subtasks, which a comment can mention
  const commentsQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
  });
  const filesQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_ATTACHMENTS(task.id),
    queryFn: () => fetchTaskAttachments(task.id),
  });
  const subtasksQuery = useQuery({ queryKey: QUERY_KEYS.SUBTASKS(task.id), queryFn: () => fetchSubtasks(task.id) });
  const messages = commentsQuery.data ?? NONE;

  // A row of the chat window opens the comments, also when this task is already open on another tab
  const { chatRef, messageId, linkKey } = useLinkedMessage(commentsQuery.isSuccess);
  const [openedLink, setOpenedLink] = useState(null);
  if (linkKey !== openedLink) {
    setOpenedLink(linkKey);
    if (linkKey) setTab("comments");
  }

  const chatProps = useTaskChat({ task });
  const firstUnreadId = useMarkCommentsRead({
    taskId: task.id,
    messages,
    isShown: tab === "comments" && commentsQuery.isSuccess,
  });

  // The number of comments is only there once they are loaded
  const tabs = TASK_DETAIL_TABS.map((item) =>
    item.id === "comments" ? { ...item, count: commentsQuery.data?.length } : item,
  );

  return (
    <div ref={chatRef} className="space-y-3">
      <ViewSwitch
        label="Task sections"
        items={details ? [TASK_DETAILS_TAB, ...tabs] : tabs}
        value={tab}
        onChange={setTab}
      />
      {/* The details are cards that come in on their own */}
      <FadeIn isStill={Boolean(details)}>
        <TabFadeIn tab={isDrawer ? "" : tab} className="space-y-3">
          <FadeInOnce isShown={tab === "details"}>{tab === "details" ? details : null}</FadeInOnce>
          {tab === "comments" && commentsQuery.isError ? (
            <ErrorBanner message={commentsQuery.error.message} onRetry={() => void commentsQuery.refetch()} />
          ) : null}
          {tab === "comments" && commentsQuery.isPending ? <RowsSkeleton rows={4} /> : null}
          {tab === "comments" && commentsQuery.data ? (
            <TaskChat
              key={messageId}
              description={task.client_visible ? "The client can read these too. Type @ for a person." : "Only the team can read these. Type @ for a person."}
              messages={messages}
              currentTeamMemberId={teamMemberId}
              subtasks={subtasksQuery.data ?? NONE}
              {...chatProps}
              onRefresh={() => void commentsQuery.refetch()}
              isRefreshing={commentsQuery.isRefetching}
              scrollToCommentId={messageId ?? firstUnreadId}
              attachments={filesQuery.data}
            />
          ) : null}
          {tab === "activity" ? <TaskActivityList taskId={task.id} version={task.version} /> : null}
        </TabFadeIn>
      </FadeIn>
    </div>
  );
}
