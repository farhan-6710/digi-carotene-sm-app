import { useEffect } from "react";
import { useBlocker } from "react-router";

import { LeaveDialog } from "@/components/shared/LeaveDialog";

// Put this on a page or sheet with a form. While hasUnsavedChanges, it asks before any link, the search or "Back" opens
// another page, and the browser asks before the tab closes. Only one can be on the screen at a time
export function AskBeforeLeaving({ hasUnsavedChanges }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const askInBrowser = (event) => event.preventDefault();
    window.addEventListener("beforeunload", askInBrowser);
    return () => window.removeEventListener("beforeunload", askInBrowser);
  }, [hasUnsavedChanges]);

  return (
    <LeaveDialog
      open={blocker.state === "blocked"}
      onStay={() => blocker.reset?.()}
      onLeave={() => blocker.proceed?.()}
    />
  );
}
