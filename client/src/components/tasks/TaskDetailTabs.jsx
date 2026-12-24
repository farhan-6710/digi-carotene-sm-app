import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { FadeIn } from "@/components/shared/FadeIn";
import { FadeInOnce } from "@/components/shared/FadeInOnce";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { TaskActivityList } from "@/components/tasks/TaskActivityList";
import { TaskComments } from "@/components/tasks/TaskComments";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASK_DETAILS_TAB, TASK_DETAIL_TABS } from "@/constants/tasks/taskDrawer";
import { useMarkCommentsRead } from "@/hooks/tasks/useMarkCommentsRead";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";

// Comments and Activity (and, in the drawer, Details first) under one segmented switch.
// Nothing moves in the drawer, which slides in itself
export function TaskDetailTabs({ task, isDrawer = false, details }) {
  const [tab, setTab] = useState(details ? "details" : "comments");

  // Fetch the comments here too, for their number on the tab. The number is only there once they are loaded
  const comments = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
  });
  const commentCount = comments.data?.filter((comment) => !comment.deleted_at).length;
  const tabs = TASK_DETAIL_TABS.map((item) => (item.id === "comments" ? { ...item, count: commentCount } : item));

  useMarkCommentsRead({ taskId: task.id, commentCount, isShown: tab === "comments" && comments.isSuccess });

  return (
    <div className="space-y-3">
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
          {tab === "comments" ? (
            <TaskComments task={task} note={task.client_visible ? "The client can read these too." : "Only the team can read these."} />
          ) : null}
          {tab === "activity" ? <TaskActivityList taskId={task.id} version={task.version} /> : null}
        </TabFadeIn>
      </FadeIn>
    </div>
  );
}
