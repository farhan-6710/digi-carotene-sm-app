import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { listenForTaskChanges } from "@/lib/socket";
import { fetchTasks } from "@/services/tasks/tasksService";

// The tasks of the All tasks page, project pages and the Work panel. Loads them again when a task changes somewhere else
export function useAllTasks() {
  useEffect(listenForTaskChanges, []);

  return useQuery({ queryKey: QUERY_KEYS.ALL_TASKS, queryFn: fetchTasks });
}
