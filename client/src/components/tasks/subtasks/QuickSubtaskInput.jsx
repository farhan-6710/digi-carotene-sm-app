import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/auth/useAuth";
import { createSubtask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { toTaskDueColumns } from "@/utils/tasks/rescheduleUtils";

// Adds a subtask from a title alone: for the person who adds it, medium priority, due with its task
export function QuickSubtaskInput({ parentTask }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [title, setTitle] = useState("");

  // Create the subtask using the tasks API. A failure keeps the text
  const addMutation = useMutation({
    mutationFn: (newTitle) =>
      createSubtask(parentTask.id, {
        title: newTitle,
        assignee_ids: [teamMemberId],
        priority: "medium",
        ...toTaskDueColumns(parentTask.eta_date, parentTask.eta_time),
      }),
    onSuccess: async (_answer, newTitle) => {
      showToast("success", `"${newTitle}" added.`);
      await refreshTasks(queryClient);
      setTitle("");
    },
    onError: (error) => showToast("error", error.message),
  });
  const isAdding = addMutation.isPending;

  function add(event) {
    event.preventDefault();
    if (title.trim() && !isAdding) addMutation.mutate(title.trim());
  }

  // readOnly and not disabled while it saves, so the cursor stays for the next one
  return (
    <form onSubmit={add} className="flex gap-2">
      <Input
        aria-label="Quick add subtask"
        placeholder="Add a subtask for yourself"
        value={title}
        readOnly={isAdding}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Button type="submit" variant="outline" size="icon" disabled={isAdding || !title.trim()} aria-busy={isAdding} aria-label="Quick add subtask">
        {isAdding ? <LoadingSpinner size="sm" /> : <Plus aria-hidden="true" />}
      </Button>
    </form>
  );
}
