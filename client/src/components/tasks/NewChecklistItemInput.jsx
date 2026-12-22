import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createChecklistItem } from "@/services/tasks/taskChecklistService";
import { showToast } from "@/utils/shared/showToast";

// Adds an item at the end of the checklist. sortOrder: the place after the last item
export function NewChecklistItemInput({ taskId, sortOrder }) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");

  // Add the item using the tasks API. A failure keeps the text
  const addMutation = useMutation({
    mutationFn: () => createChecklistItem(taskId, { title: title.trim(), sort_order: sortOrder }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_CHECKLIST(taskId) });
      setTitle("");
    },
    onError: (error) => showToast("error", error.message),
  });
  const isAdding = addMutation.isPending;

  return (
    <>
      <Input
        aria-label="Add checklist item"
        placeholder="Add an item and press Enter"
        value={title}
        disabled={isAdding}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && title.trim() && !isAdding) addMutation.mutate();
        }}
      />
      {isAdding ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoadingSpinner size="sm" /> Adding…</p>
      ) : null}
    </>
  );
}
