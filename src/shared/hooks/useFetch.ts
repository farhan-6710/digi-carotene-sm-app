import { useCallback, useEffect, useRef, useState } from "react";

// Small data-loading helper used by query hooks.
// Loads on mount and whenever `load` changes, and exposes a manual reload.
// `isLoading`: the first load, or a load with new parameters (show a skeleton).
// `isRefreshing`: a reload of the same data (keep the content on screen; a refresh button may spin).
// A failed first load resets data to `fallback`; a failed refresh keeps the data it had.
// Pass a `load` function wrapped in useCallback so it stays stable across renders.
export function useFetch<T>(load: () => Promise<T>, fallback: T) {
  const fallbackRef = useRef(fallback);
  /** The `load` the current data came from. */
  const loadedWithRef = useRef<(() => Promise<T>) | null>(null);

  const [data, setData] = useState<T>(fallback);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fallbackRef.current = fallback;
  }, [fallback]);

  const reload = useCallback(async () => {
    const isRefresh = loadedWithRef.current === load;
    if (isRefresh) setIsRefreshing(true);
    else setIsLoading(true);
    setError(null);

    try {
      setData(await load());
      loadedWithRef.current = load;
    } catch (err) {
      if (!isRefresh) setData(fallbackRef.current);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [load]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load on mount and whenever `load` changes
    void reload();
  }, [reload]);

  return { data, setData, isLoading, isRefreshing, error, setError, reload };
}
