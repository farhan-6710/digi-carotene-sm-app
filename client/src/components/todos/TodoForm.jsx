import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TodoFormFields } from "@/components/todos/TodoFormFields";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createTodo, updateTodo } from "@/services/todos/todosService";
import { showToast } from "@/utils/shared/showToast";
import { toTodoData, toTodoForm } from "@/utils/todos/todoFormUtils";

// The fields and buttons inside TodoFormDialog. todo: null adds a new one
export function TodoForm({ todo, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toTodoForm(todo));
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Null while the title or the ETA is missing: then it can't be saved yet
  const data = toTodoData(form);

  // Update the to-do, or add a new one
  const saveMutation = useMutation({
    mutationFn: () => (todo ? updateTodo(todo.id, data) : createTodo(data)),
    onSuccess: () => {
      showToast("success", todo ? "To-do updated." : "To-do added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS });
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  // Closing belongs to this form only: when the user already closed it, another one may be open by now
  const save = () => saveMutation.mutate(undefined, { onSuccess: onClose });

  return (
    <>
      <DialogHeader>
        <DialogTitle>{todo ? "Edit to-do" : "Add to-do"}</DialogTitle>
        <DialogDescription>Personal reminder with an ETA deadline.</DialogDescription>
      </DialogHeader>

      <TodoFormFields values={form} onFieldChange={changeField} disabled={isSaving} />

      <DialogFooter className="gap-2">
        {todo ? (
          <Button variant="destructive" onClick={onDelete} className="sm:mr-auto" disabled={isSaving}>
            Delete
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={save} disabled={!data || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {todo ? "Save" : "Add"}
        </Button>
      </DialogFooter>
    </>
  );
}
