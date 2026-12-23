import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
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

  function add(event) {
    event.preventDefault();
    if (title.trim() && !isAdding) addMutation.mutate();
  }

  // readOnly and not disabled while it saves, so the cursor stays for the next one
  return (
    <form onSubmit={add} className="flex gap-2">
      <Input
        aria-label="Add a step"
        placeholder="Add a step for yourself"
        value={title}
        readOnly={isAdding}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Button type="submit" variant="outline" size="icon" disabled={isAdding || !title.trim()} aria-busy={isAdding} aria-label="Add a step">
        {isAdding ? <LoadingSpinner size="sm" /> : <Plus aria-hidden="true" />}
      </Button>
    </form>
  );
}
