import { useState } from "react";

import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskChat } from "@/components/tasks/TaskChat";
import { useTaskAttachments } from "@/hooks/tasks/useTaskAttachments";
import { useTaskCommentReads } from "@/hooks/tasks/useTaskCommentReads";
import { TASK_DETAILS_TAB, TASK_DRAWER_TABS } from "@/constants/tasks/taskDrawer";
import { SegmentedControl } from "@/components/shared/SegmentedControl";

const withCount = (comments) =>
  TASK_DRAWER_TABS.map((item) => (item.id === "comments" ? { ...item, count: comments } : item));

/** Comments and Activity (and, in the drawer, Details first) under one segmented switch. */
export function DrawerTabs({ detail, task, details }) {
  const [tab, setTab] = useState(details ? "details" : "comments");
  const files = useTaskAttachments(task.id, detail.messages.length);
  const firstUnreadId = useTaskCommentReads({
    taskId: task.id,
    teamMemberId: detail.teamMemberId,
    messages: detail.messages,
    enabled: tab === "comments",
  });

  return (
    <div className="space-y-3">
      <SegmentedControl
        label="Task sections"
        items={details ? [TASK_DETAILS_TAB, ...withCount(detail.messages.length)] : withCount(detail.messages.length)}
        value={tab}
        onChange={setTab}
      />
      {tab === "details" ? details : null}
      {tab === "comments" ? (
        <TaskChat
          messages={detail.messages}
          currentTeamMemberId={detail.teamMemberId}
          chatParticipants={detail.chatParticipants}
          subtasks={detail.chatSubtasks}
          {...detail.chat.threadProps}
          onRefresh={() => void detail.reload()}
          isRefreshing={detail.isRefreshing}
          scrollToCommentId={firstUnreadId}
          attachments={files.attachments}
        />
      ) : null}
      {tab === "activity" ? <TaskActivityList taskId={task.id} version={task.version} /> : null}
    </div>
  );
}
