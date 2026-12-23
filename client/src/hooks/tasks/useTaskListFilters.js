import { useState } from "react";
import { useSearchParams } from "react-router";

import { DEFAULT_TASK_VIEW, TASK_VIEW_PARAM, TASK_VIEWS } from "@/constants/tasks/taskBoard";
import {
  TASK_CLIENT_FILTER_PARAM,
  TASK_DUE_FILTERS,
  TASK_FILTER_PARAMS,
  TASKS_ALL_CLIENTS,
  TASK_PROJECT_FILTER_PARAM,
  TASKS_ALL_PROJECTS,
} from "@/constants/tasks/taskFilters";
import { DEFAULT_TASK_SORT, TASK_SORT_PARAM, TASK_SORTS } from "@/constants/tasks/taskSort";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_PARAM,
  TASK_STATUS_FILTERS,
} from "@/constants/tasks/taskStatusFilter";
import { DEFAULT_TASK_TAB, TASK_TAB_PARAM, TASK_TABS } from "@/constants/tasks/taskTabs";
import { usePeriod } from "@/hooks/shared/usePeriod";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { withUrlParams } from "@/utils/shared/urlParamUtils";
import { splitList } from "@/utils/tasks/taskFilters";

const ALL_DATES = { mode: "all" };
const ALL_FILTER_PARAMS = [
  TASK_STATUS_FILTER_PARAM,
  TASK_CLIENT_FILTER_PARAM,
  TASK_PROJECT_FILTER_PARAM,
  TASK_TAB_PARAM,
  ...Object.values(TASK_FILTER_PARAMS),
];

// The filters, the sort and List or Board of All tasks and My tasks. All but the search text and the dates live in the
// address, so a link and a saved view keep them
export function useTaskListFilters() {
  const [view, setView] = useUrlParam(TASK_VIEW_PARAM, DEFAULT_TASK_VIEW, TASK_VIEWS);
  const [tab, setTab] = useUrlParam(TASK_TAB_PARAM, DEFAULT_TASK_TAB, TASK_TABS);
  const [sort, setSort] = useUrlParam(TASK_SORT_PARAM, DEFAULT_TASK_SORT, TASK_SORTS);
  const [statusFilter, setStatusFilter] = useUrlParam(TASK_STATUS_FILTER_PARAM, DEFAULT_TASK_STATUS_FILTER, TASK_STATUS_FILTERS);
  const [clientFilter, setClientFilter] = useUrlParam(TASK_CLIENT_FILTER_PARAM, TASKS_ALL_CLIENTS);
  const [projectFilter, setProjectFilter] = useUrlParam(TASK_PROJECT_FILTER_PARAM, TASKS_ALL_PROJECTS);
  const [searchQuery, setSearchQuery] = useState("");
  // The list starts with all dates, so a late task is never hidden
  const { range, periodProps } = usePeriod(ALL_DATES);
  const showAllDates = () => periodProps.onChange(ALL_DATES);

  // The people, priority and due filters. One change writes them all at once, so none is lost
  const [searchParams, setSearchParams] = useSearchParams();
  const { assignee, reviewer, raisedBy, priority, due } = TASK_FILTER_PARAMS;
  const readList = (name) => splitList(searchParams.get(name) ?? "");
  const advancedFilters = {
    assignees: readList(assignee),
    reviewers: readList(reviewer),
    raisedBy: readList(raisedBy),
    priorities: readList(priority),
    due: TASK_DUE_FILTERS.find((id) => id === searchParams.get(due)) ?? "",
  };

  function setAdvancedFilters(next) {
    const values = {
      [assignee]: next.assignees.join(","),
      [reviewer]: next.reviewers.join(","),
      [raisedBy]: next.raisedBy.join(","),
      [priority]: next.priorities.join(","),
      [due]: next.due,
    };
    setSearchParams((prev) => withUrlParams(prev, values), { replace: true });
  }

  // The buttons above All tasks set a status and a due filter together
  const setStatusAndDue = (nextStatus, nextDue) =>
    setSearchParams((prev) => withUrlParams(prev, { [TASK_STATUS_FILTER_PARAM]: nextStatus, [due]: nextDue }), {
      replace: true,
    });

  function clearFilters() {
    setSearchQuery("");
    showAllDates();
    const empty = Object.fromEntries(ALL_FILTER_PARAMS.map((name) => [name, ""]));
    setSearchParams((prev) => withUrlParams(prev, empty), { replace: true });
  }

  return {
    view, setView, tab, setTab, sort, setSort, statusFilter, setStatusFilter,
    clientFilter, setClientFilter, projectFilter, setProjectFilter,
    advancedFilters, setAdvancedFilters, searchQuery, setSearchQuery,
    range, periodProps, showAllDates, setStatusAndDue, clearFilters,
  };
}
