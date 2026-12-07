import { useCallback, useRef, useState } from "react";

import type { BackfillProgress } from "@/features/growth-and-analytics/types/types";
import { percentFromProgress } from "@/features/growth-and-analytics/utils/shared/backfillProgress";

/** Progress modal for a cancellable backfill: open state, percent, label, footnote and the abort signal. */
export function useBackfillModal() {
  const [open, setOpen] = useState(false);
  const [percent, setPercent] = useState(0);
  const [label, setLabel] = useState("Starting…");
  const [footnote, setFootnote] = useState<string | undefined>();
  const abortRef = useRef<AbortController | null>(null);

  const begin = useCallback((nextFootnote?: string) => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setPercent(0);
    setLabel("Starting…");
    setFootnote(nextFootnote);
    setOpen(true);
  }, []);

  const handleProgress = useCallback((progress: BackfillProgress) => {
    setPercent(percentFromProgress(progress));
    setLabel(progress.label);
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  /** Read at call time, after `begin`, so the newest signal is used. */
  const progressOptions = useCallback(
    () => ({
      signal: abortRef.current?.signal,
      onProgress: handleProgress,
    }),
    [handleProgress],
  );

  return { open, setOpen, percent, label, footnote, begin, cancel, progressOptions };
}
