import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { FormSheet } from "@/components/shared/FormSheet";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createTodo, updateTodo } from "@/services/todos/todosService";
import { showToast } from "@/utils/shared/showToast";
import { toTodoData, toTodoForm } from "@/utils/todos/todoFormUtils";

// Adds or edits a to-do. todo: null adds a new one
export function TodoFormSheet({ todo, onClose }) {
  const queryClient = useQueryClient();
  const [savedValues] = useState(() => toTodoForm(todo));
  const [values, setValues] = useState(savedValues);
  const changeField = (field, value) => setValues({ ...values, [field]: value });

  // Null while the title or the due date is missing: then it can't be saved yet
  const data = toTodoData(values);

  // Save the to-do using the to-dos API
  const saveMutation = useMutation({
    mutationFn: () => (todo ? updateTodo(todo.id, data) : createTodo(data)),
    onSuccess: () => {
      showToast("success", todo ? "To-do updated." : "To-do added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <FormSheet
      title={todo ? "Edit to-do" : "Add to-do"}
      description="A private note to yourself. Nobody else sees it."
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(data)}
      saveLabel={todo ? "Save" : "Add to-do"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <label className="block text-xs font-semibold text-muted-foreground">
        What do you want to do? *
        <input
          value={values.title}
          onChange={(event) => changeField("title", event.target.value)}
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      <label className="block text-xs font-semibold text-muted-foreground">
        Note
        <textarea
          value={values.description}
          onChange={(event) => changeField("description", event.target.value)}
          disabled={isSaving}
          className={`${formFieldClassName} min-h-24 resize-none`}
        />
      </label>
      <PostDateTimePicker
        label="Due"
        value={values.due}
        onChange={(due) => changeField("due", due)}
        required
        disabled={isSaving}
      />
    </FormSheet>
  );
}
