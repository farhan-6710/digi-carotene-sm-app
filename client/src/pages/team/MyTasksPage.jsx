import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { TasksWorkspace } from "@/components/tasks/TasksWorkspace";
import { ViewAsPicker } from "@/components/tasks/ViewAsPicker";
import { TASKS_SHOW_PARAM, WAITING_TASKS_LABELS } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { MY_TASKS_EMPTY_MESSAGES } from "@/constants/tasks/quickViews";
import { VIEW_AS_PARAM } from "@/constants/tasks/taskFilters";
import { DEFAULT_TASK_STATUS_FILTER, TASK_STATUS_FILTER_PARAM } from "@/constants/tasks/taskStatusFilter";
import { useAuth } from "@/hooks/auth/useAuth";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { useTaskListFilters } from "@/hooks/tasks/useTaskListFilters";
import { listenForTaskChanges } from "@/lib/socket";
import { fetchMyTasks, fetchNeedsAttention } from "@/services/tasks/tasksService";
import { getWaitingTasks } from "@/utils/dashboard/waitingTasks";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";
import { withUrlParams } from "@/utils/shared/urlParamUtils";
import { matchTasks } from "@/utils/tasks/taskPageFilters";

const NO_TASKS = [];

// The tasks and subtasks of one person: your own, and for admins and managers also those of a teammate.
// The buttons above the list (?show=) leave only those that wait for this person. The Dashboard links to them
export function MyTasksPage() {
  const { teamRole, teamMemberId } = useAuth();
  const [, setSearchParams] = useSearchParams();
  const [viewAs] = useUrlParam(VIEW_AS_PARAM, "");
  const [showParam] = useUrlParam(TASKS_SHOW_PARAM, "", Object.keys(WAITING_TASKS_LABELS));
  const list = useTaskListFilters();
  const canViewAs = isAdminOrManagerRole(teamRole);
  const teammateId = canViewAs && viewAs && viewAs !== teamMemberId ? viewAs : undefined;
  const personId = teammateId ?? teamMemberId ?? "";
  // What a teammate only follows is not known here
  const shows = Object.keys(WAITING_TASKS_LABELS).filter((id) => !teammateId || id !== "followed");
  const show = shows.includes(showParam) ? showParam : "";

  // Fetch the tasks using the tasks API, and again when a task changes somewhere else
  const myTasks = useQuery({
    queryKey: QUERY_KEYS.MY_TASKS(personId),
    queryFn: () => fetchMyTasks({ member_id: teammateId }),
  });
  useEffect(listenForTaskChanges, []);

  // Fetch the same tasks as the Dashboard, so the numbers are the same
  const needsAttention = useQuery({
    queryKey: QUERY_KEYS.NEEDS_ATTENTION,
    queryFn: fetchNeedsAttention,
    enabled: !teammateId,
  });
  const waitingQuery = teammateId ? myTasks : needsAttention;
  const waitingTasks = getWaitingTasks(waitingQuery.data ?? NO_TASKS, personId, new Date());

  // Each button says how many tasks it would show with the other filters as they are
  const openList = { ...list, statusFilter: DEFAULT_TASK_STATUS_FILTER };
  const countTasks = (query, tasks) =>
    query.data ? matchTasks(tasks, openList, teamMemberId, new Date()).length : undefined;
  const isDefaultStatus = list.view === "board" || list.statusFilter === DEFAULT_TASK_STATUS_FILTER;

  const quickViews = {
    items: [
      { id: "open", label: list.view === "board" ? "All" : "Open", count: countTasks(myTasks, myTasks.data) },
      ...shows.map((id) => ({ id, label: WAITING_TASKS_LABELS[id], count: countTasks(waitingQuery, waitingTasks[id]) })),
    ],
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
    <TasksWorkspace
      page="my"
      tasks={show ? waitingTasks[show] : (myTasks.data ?? NO_TASKS)}
      tasksQuery={show ? waitingQuery : myTasks}
      list={list}
      quickViews={quickViews}
      description={teammateId ? "The tasks of a teammate, as they see them." : "What you do and what you review."}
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
