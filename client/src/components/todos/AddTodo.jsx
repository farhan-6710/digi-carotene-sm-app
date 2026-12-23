import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createTodo } from "@/services/todos/todosService";
import { showToast } from "@/utils/shared/showToast";
import { toNewTodo } from "@/utils/todos/todoFormUtils";

// One line to add a to-do for today: type, Enter, done
export function AddTodo() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");

  // Add the to-do. The line is empty again when it is saved, and keeps the text when it failed.
  // What was typed for the next one in the meantime stays
  const addMutation = useMutation({
    mutationFn: (newTitle) => createTodo(toNewTodo(newTitle)),
    onSuccess: (_todo, newTitle) => {
      setTitle((current) => (current === newTitle ? "" : current));
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS });
    },
    onError: (error) => showToast("error", error.message),
  });

  const add = (event) => {
    event.preventDefault();
    if (addMutation.isPending) return;
    if (title.trim()) addMutation.mutate(title);
    // Nothing typed yet: go to the line
    else event.currentTarget.elements.title.focus();
  };

  return (
    <form onSubmit={add} className="flex gap-2">
      <Input
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Add a to-do for today"
        aria-label="Add a to-do for today"
        enterKeyHint="done"
      />
      <Button type="submit" variant="accent" size="icon" aria-label="Add to-do" disabled={addMutation.isPending}>
        {addMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Plus />}
      </Button>
    </form>
  );
}
