import { useState } from "react";

import { TaskActivityList } from "@/features/tasks-management/components/TaskActivityList";
import { TaskChat } from "@/features/tasks-management/components/TaskChat";
import { useTaskAttachments } from "@/features/tasks-management/hooks/useTaskAttachments";
import { useTaskCommentReads } from "@/features/tasks-management/hooks/useTaskCommentReads";
import { TASK_DRAWER_TABS } from "@/features/tasks-management/constants/taskDrawer";
import type { DrawerTabsProps, TaskDrawerTabId } from "@/features/tasks-management/types/taskDrawer";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

export function DrawerTabs({ detail, task }: DrawerTabsProps) {
  const [tab, setTab] = useState<TaskDrawerTabId>("comments");
  const files = useTaskAttachments(task.id, detail.messages.length);
  const firstUnreadId = useTaskCommentReads({
    taskId: task.id,
    teamMemberId: detail.teamMemberId,
    messages: detail.messages,
    enabled: tab === "comments",
  });

  return (
    <div className="space-y-3">
      <SegmentedControl label="Task discussion" items={TASK_DRAWER_TABS} value={tab} onChange={setTab} />
      {tab === "comments" ? (
        <TaskChat
          messages={detail.messages}
          currentTeamMemberId={detail.teamMemberId}
          chatParticipants={detail.chatParticipants}
          subtasks={detail.chatSubtasks}
          {...detail.chat.threadProps}
          onRefresh={() => void detail.reload()}
          isRefreshing={detail.isLoading}
          scrollToCommentId={firstUnreadId}
          attachments={files.attachments}
        />
      ) : (
        <TaskActivityList taskId={task.id} version={task.version} />
      )}
    </div>
  );
}
