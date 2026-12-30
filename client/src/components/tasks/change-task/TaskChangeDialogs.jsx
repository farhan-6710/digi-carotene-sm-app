import { AnimatePresence } from "framer-motion";

import { ChangeTaskStatusDialogs } from "@/components/tasks/change-task/ChangeTaskStatusDialogs";
import { MoveTaskDialog } from "@/components/tasks/change-task/MoveTaskDialog";

// The questions of a change in the list or on the board. changes: what useTaskChanges returns
export function TaskChangeDialogs({ changes }) {
  return (
    <>
      <ChangeTaskStatusDialogs status={changes.status} />
      <AnimatePresence>
        {changes.reschedule.task ? <MoveTaskDialog {...changes.reschedule} /> : null}
      </AnimatePresence>
    </>
  );
}
