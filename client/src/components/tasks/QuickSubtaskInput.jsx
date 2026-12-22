import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/auth/useAuth";
import { createSubtask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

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
  const isSaving = addMutation.isPending;

  return (
    <div className="space-y-1.5">
      <Input
        aria-label="Quick add subtask"
        placeholder="Add a subtask and press Enter"
        value={title}
        disabled={isSaving}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && title.trim() && !isSaving) addMutation.mutate(title.trim());
        }}
      />
      {isSaving ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <LoadingSpinner size="sm" /> Adding subtask…
        </p>
      ) : null}
    </div>
  );
}
