import { ChangeTaskStatusDialogs } from "@/components/tasks/ChangeTaskStatusDialogs";
import { MoveTaskDialog } from "@/components/tasks/MoveTaskDialog";

// The questions of a change in the list or on the board. changes: what useTaskChanges returns
export function TaskChangeDialogs({ changes }) {
  return (
    <>
      <ChangeTaskStatusDialogs status={changes.status} />
      {changes.reschedule.task ? <MoveTaskDialog {...changes.reschedule} /> : null}
    </>
  );
}
