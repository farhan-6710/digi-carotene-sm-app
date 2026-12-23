import { AnimatePresence } from "framer-motion";

import { ChangeStatusDialog } from "@/components/tasks/ChangeStatusDialog";
import { OpenItemsDialog } from "@/components/tasks/OpenItemsDialog";

// The questions of a status change. status: what useChangeTaskStatus returns
export function ChangeTaskStatusDialogs({ status }) {
  const { asking, stopped, isSaving } = status;

  return (
    <>
      <AnimatePresence>
        {asking ? (
          <ChangeStatusDialog
            key="ChangeStatusDialog"
            action={asking.action}
            currentReviewerId={asking.task.reviewer_id}
            isSaving={isSaving}
            onClose={status.onCancel}
            onConfirm={status.onAnswer}
          />
        ) : null}
        {stopped ? (
          <OpenItemsDialog
            key="OpenItemsDialog"
            message={stopped.message}
            overrides={stopped.overrides}
            isSaving={isSaving}
            onOverride={status.onOverride}
            onClose={status.onLeaveStopped}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
