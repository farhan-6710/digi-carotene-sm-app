import { useCallback } from "react";
import { useSearchParams } from "react-router";

import { TASK_DRAWER_PARAM } from "@/features/tasks-management/constants/taskDrawer";

/** Link that opens a task in the drawer on the current page, keeping the other URL params. */
export function useTaskDrawerPath() {
  const [searchParams] = useSearchParams();

  return useCallback(
    (key: string) => {
      const next = new URLSearchParams(searchParams);
      next.set(TASK_DRAWER_PARAM, key);
      return `?${next.toString()}`;
    },
    [searchParams],
  );
}
