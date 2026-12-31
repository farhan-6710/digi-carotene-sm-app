import { useRef, useState } from "react";

import { percentFromStep } from "@/utils/results/shared/syncSteps";

const START = { completed: 0, total: 1, label: "Starting…" };

// The progress window while an account is connected or refetched, and the button that cancels it
export function useSyncProgress() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(START);
  const cancelRef = useRef(null);

  // Open the window. Gives the options for the request: how to cancel it, and where its steps go
  function start() {
    cancelRef.current = new AbortController();
    setStep(START);
    setOpen(true);
    return { signal: cancelRef.current.signal, onStep: setStep };
  }

  return {
    start,
    close: () => setOpen(false),
    dialogProps: {
      open,
      percent: percentFromStep(step),
      label: step.label,
      onCancel: () => cancelRef.current?.abort(),
    },
  };
}
