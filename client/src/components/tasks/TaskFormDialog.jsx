import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeleteTaskDialog } from "@/components/tasks/DeleteTaskDialog";
import { TaskForm } from "@/components/tasks/TaskForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Adds or edits a task. task: null adds a new one, on the project of projectKey if there is one.
// onDeleted: for an open task, which has to close
export function TaskFormDialog({ task, projectKey = "", open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  // Closing while it saves would hide what happened to the task
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-lg! flex-col overflow-hidden sm:w-full sm:max-w-xl!">
          {/* key: another task starts with a fresh form */}
          <TaskForm
            key={task?.id ?? "new"}
            task={task}
            projectKey={projectKey}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {task ? (
        <DeleteTaskDialog
          taskId={task.id}
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          onDeleted={() => {
            close();
            onDeleted?.();
          }}
        />
      ) : null}
    </>
  );
}
