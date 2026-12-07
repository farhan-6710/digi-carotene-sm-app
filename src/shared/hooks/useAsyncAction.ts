import { useCallback, useRef, useState } from "react";

import type { ActionToast, AsyncActionOptions } from "@/shared/types/formDialog";
import { showActionToast, showToast } from "@/shared/utils/showToast";

/**
 * Runs one async action at a time with a busy flag.
 * The task may return a success message (toasted). Errors go to `setError` and an error toast.
 * `run` resolves to true when the task succeeded (false when it failed or another action was running).
 */
export function useAsyncAction(setError?: (message: string | null) => void) {
  const [isRunning, setIsRunning] = useState(false);
  const runningRef = useRef(false);

  const run = useCallback(
    async (task: () => Promise<ActionToast | void>, { errorMessage, rethrow }: AsyncActionOptions): Promise<boolean> => {
      if (runningRef.current) return false;
      runningRef.current = true;
      setIsRunning(true);
      setError?.(null);
      try {
        const successMessage = await task();
        if (successMessage) showActionToast(successMessage);
        return true;
      } catch (err) {
        if (rethrow?.(err)) throw err;
        const message = err instanceof Error ? err.message : errorMessage;
        setError?.(message);
        showToast("error", message);
        return false;
      } finally {
        runningRef.current = false;
        setIsRunning(false);
      }
    },
    [setError],
  );

  return { isRunning, run };
}
