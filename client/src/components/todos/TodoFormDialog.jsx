import { useState } from "react";

import { DeleteTodoDialog } from "@/components/todos/DeleteTodoDialog";
import { TodoForm } from "@/components/todos/TodoForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Adds or edits a to-do. todo: null adds a new one
export function TodoFormDialog({ todo, open, onOpenChange }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const close = () => onOpenChange(false);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          {/* key: another to-do starts with a fresh form */}
          <TodoForm key={todo?.id ?? "new"} todo={todo} onClose={close} onDelete={() => setIsDeleteOpen(true)} />
        </DialogContent>
      </Dialog>

      {todo ? (
        <DeleteTodoDialog todo={todo} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} onDeleted={close} />
      ) : null}
    </>
  );
}
