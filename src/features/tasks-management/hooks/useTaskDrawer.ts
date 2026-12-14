import { useCallback, useEffect } from "react";

import { TASK_DRAWER_PARAM, TYPING_SELECTOR } from "@/features/tasks-management/constants/taskDrawer";
import { fetchTaskRef } from "@/services/tasks/taskDrawerService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useUrlParam } from "@/shared/hooks/useUrlParam";

/** Which task the drawer shows, plus J / K to move through the list behind it. */
export function useTaskDrawer(keys: string[]) {
  const [openKey, setOpenKey] = useUrlParam<string>(TASK_DRAWER_PARAM, "");
  const load = useCallback(() => (openKey ? fetchTaskRef(openKey) : Promise.resolve(null)), [openKey]);
  const { data: taskRef, isLoading, error } = useFetch(load, null);

  useEffect(() => {
    if (!openKey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(TYPING_SELECTOR)) return;
      const step = event.key === "j" ? 1 : event.key === "k" ? -1 : 0;
      const next = keys[keys.indexOf(openKey) + step];
      if (step !== 0 && next) setOpenKey(next);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys, openKey, setOpenKey]);

  return { openKey, close: () => setOpenKey(""), taskRef, isLoading, error };
}
