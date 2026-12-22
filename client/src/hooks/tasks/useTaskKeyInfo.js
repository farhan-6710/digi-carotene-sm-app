import { useCallback } from "react";

import { useFetch } from "@/hooks/shared/useFetch";
import { fetchTasksByKeys } from "@/services/tasks/taskKeyStatusService";

const NONE = {};

/** One query for every task key in the visible comments. A failed lookup leaves plain links. */
export function useTaskKeyInfo(keys) {
  const signature = keys.join(",");
  const load = useCallback(() => fetchTasksByKeys(signature ? signature.split(",") : []), [signature]);
  return useFetch(load, NONE).data;
}
