import { useCallback } from "react";

import type { TaskKeyInfo } from "@/features/tasks-management/types/taskKeys";
import { useFetch } from "@/shared/hooks/useFetch";
import { fetchTasksByKeys } from "@/services/tasks/taskKeyStatusService";

const NONE: Record<string, TaskKeyInfo> = {};

/** One query for every task key in the visible comments. A failed lookup leaves plain links. */
export function useTaskKeyInfo(keys: string[]) {
  const signature = keys.join(",");
  const load = useCallback(() => fetchTasksByKeys(signature ? signature.split(",") : []), [signature]);
  return useFetch(load, NONE).data;
}
