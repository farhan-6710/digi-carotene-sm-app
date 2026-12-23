import { useState } from "react";
import { useIsMutating } from "@tanstack/react-query";

import { DeleteTaskDialog } from "@/components/tasks/DeleteTaskDialog";
import { SubtaskForm } from "@/components/tasks/SubtaskForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Adds or edits a subtask. subtask: null adds a new one to parentTask. onDeleted: for an open subtask, which has to close
export function SubtaskFormDialog({ subtask, parentTask, open, onOpenChange, onDeleted }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  // Closing while it saves would hide what happened to the subtask
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-lg! flex-col overflow-hidden sm:w-full sm:max-w-xl!">
          {/* key: another subtask starts with a fresh form */}
          <SubtaskForm
            key={subtask?.id ?? "new"}
            subtask={subtask}
            parentTask={parentTask}
            onClose={close}
            onDelete={() => setIsDeleteOpen(true)}
          />
        </DialogContent>
      </Dialog>

      {subtask ? (
        <DeleteTaskDialog
          taskId={subtask.id}
          isSubtask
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
