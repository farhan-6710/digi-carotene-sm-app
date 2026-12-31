import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { TasksPageContent } from "@/components/tasks/TasksPageContent";
import { ViewAsPicker } from "@/components/tasks/filters/ViewAsPicker";
import { TASKS_SHOW_PARAM, WAITING_TASKS_LABELS } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { MY_TASKS_EMPTY_MESSAGES } from "@/constants/tasks/quickViews";
import { VIEW_AS_PARAM, DEFAULT_TASK_STATUS_FILTER, TASK_STATUS_FILTER_PARAM } from "@/constants/tasks/taskFilters";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { useTaskListFilters } from "@/hooks/tasks/useTaskListFilters";
import { fetchMyTasks, fetchNeedsAttention } from "@/services/tasks/tasksService";
import { getWaitingTasks } from "@/utils/dashboard/waitingTasks";
import { withUrlParams } from "@/utils/shared/urlParams";
import { getMyTasksButtons } from "@/utils/tasks/myTasksButtons";

const NO_TASKS = [];

// The tasks and subtasks of one person: your own, and for who may read all tasks also those of a teammate.
// The buttons above the list (?show=) leave only those that wait for this person. The Dashboard links to them
export function MyTasksPage() {
  const { teamMemberId } = useAuth();
  const { getScope } = usePermission();
  const [, setSearchParams] = useSearchParams();
  const [viewAs] = useUrlParam(VIEW_AS_PARAM, "");
  const [showParam] = useUrlParam(TASKS_SHOW_PARAM, "", Object.keys(WAITING_TASKS_LABELS));
  const list = useTaskListFilters();
  const canViewAs = getScope("tasks.read") === "all";
  const teammateId = canViewAs && viewAs && viewAs !== teamMemberId ? viewAs : undefined;
  const personId = teammateId ?? teamMemberId ?? "";
  // What a teammate only follows is not known here
  const waitingIds = Object.keys(WAITING_TASKS_LABELS).filter((id) => !teammateId || id !== "followed");
  const show = waitingIds.includes(showParam) ? showParam : "";

  // Fetch the tasks using the tasks API
  const myTasks = useQuery({
    queryKey: QUERY_KEYS.MY_TASKS(personId),
    queryFn: () => fetchMyTasks({ member_id: teammateId }),
  });

  // Fetch the same tasks as the Dashboard, so the numbers are the same
  const needsAttention = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: !teammateId,
  });
  const waitingQuery = teammateId ? myTasks : needsAttention;
  const waitingTasks = waitingQuery.data ? getWaitingTasks(waitingQuery.data, personId, new Date()) : undefined;
  const chosenTasks = show ? waitingTasks?.[show] : myTasks.data;

  // With another status than the default, no button is the chosen one
  const isDefaultStatus = list.view === "board" || list.statusFilter === DEFAULT_TASK_STATUS_FILTER;

  const quickViews = {
    items: getMyTasksButtons({ tasks: myTasks.data, waitingTasks, waitingIds, list, teamMemberId }, new Date()),
    value: isDefaultStatus ? show || "open" : "",
    onChange: (id) =>
      setSearchParams(
        (prev) => withUrlParams(prev, { [TASKS_SHOW_PARAM]: id === "open" ? "" : id, [TASK_STATUS_FILTER_PARAM]: "" }),
        { replace: true },
      ),
    emptyPicture: "all-caught-up",
    emptyMessage: MY_TASKS_EMPTY_MESSAGES[show],
    filterCount: 0,
  };

  return (
    <TasksPageContent
      page="my"
      tasks={chosenTasks ?? NO_TASKS}
      tasksQuery={show ? waitingQuery : myTasks}
      list={list}
      quickViews={quickViews}
      description={teammateId ? "See the tasks this teammate has to do, and those they review." : "See the tasks you have to do, and those you have to review."}
      personPicker={
        canViewAs ? (
          <ViewAsPicker
            value={personId}
            selfId={teamMemberId ?? ""}
            onChange={(id) =>
              setSearchParams(
                (prev) => withUrlParams(prev, { [VIEW_AS_PARAM]: id, [TASKS_SHOW_PARAM]: show === "followed" ? "" : show }),
                { replace: true },
              )
            }
          />
        ) : null
      }
    />
  );
}
