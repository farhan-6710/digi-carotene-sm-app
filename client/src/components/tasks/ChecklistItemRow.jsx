import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ellipsis, GripVertical, ListTree, Trash2 } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { CHECKLIST_DRAG_TYPE } from "@/constants/tasks/checklist";
import { cn } from "@/lib/utils";
import { turnItemIntoSubtask } from "@/services/tasks/taskChecklistService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";

// One item of the checklist. Click the text to rename it, drag the row to move it. onChange: saves { title } or { is_done }
export function ChecklistItemRow({
  item, taskId, canEdit, isDragging, isSaving, onChange, onDelete, onDragStart, onDragEnd, onDropOn,
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(null);

  // Turn the item into a subtask. The server creates the subtask first and then removes the item
  const subtaskMutation = useMutation({
    mutationFn: () => turnItemIntoSubtask(item.id),
    onSuccess: ({ item_removed: isRemoved }) => {
      showToast("success", `"${item.title}" added.`);
      if (!isRemoved) showToast("error", "The subtask was created, but the item could not be removed.");
      return Promise.all([
        refreshTasks(queryClient),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_CHECKLIST(taskId) }),
      ]);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isBusy = isSaving || subtaskMutation.isPending;
  const canChange = canEdit && !isBusy;

  function rename() {
    const title = draft?.trim();
    if (title && title !== item.title) onChange({ title });
    setDraft(null);
  }

  return (
    <li
      draggable={canChange && draft === null}
      onDragStart={(event) => {
        event.dataTransfer.setData(CHECKLIST_DRAG_TYPE, item.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => (canChange ? event.preventDefault() : undefined)}
      onDrop={(event) => {
        event.preventDefault();
        onDropOn();
      }}
      aria-busy={isBusy}
      className={cn("flex items-center gap-3 py-1.5", (isDragging || isBusy) && "opacity-60")}
    >
      {canEdit ? <GripVertical className="-mr-1 hidden size-4 shrink-0 cursor-grab text-muted-foreground sm:block" aria-hidden /> : null}
      {isBusy ? (
        <span role="status" aria-label="Saving" className="flex size-4 shrink-0 items-center justify-center"><LoadingSpinner size="sm" /></span>
      ) : (
        <Checkbox
          checked={item.is_done} disabled={!canEdit} aria-label={`Done: ${item.title}`}
          onCheckedChange={() => onChange({ is_done: !item.is_done })}
        />
      )}
      {canEdit && draft !== null ? (
        <Input
          autoFocus aria-label="Rename item" size="sm" className="min-w-0 flex-1" value={draft}
          onChange={(event) => setDraft(event.target.value)} onBlur={rename}
          onKeyDown={(event) => {
            if (event.key === "Enter") rename();
            if (event.key === "Escape") setDraft(null);
          }}
        />
      ) : (
        <button
          type="button" title={canEdit ? "Click to rename" : undefined} disabled={!canChange} onClick={() => setDraft(item.title)}
          className={cn("min-w-0 flex-1 rounded-md py-1 text-left wrap-anywhere outline-none focus-visible:ring-2 focus-visible:ring-primary", item.is_done && "text-muted-foreground line-through")}
        >
          {item.title}
        </button>
      )}
      {canEdit ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" disabled={isBusy} aria-label={`More for "${item.title}"`}>
              <Ellipsis aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => subtaskMutation.mutate()}>
              <ListTree aria-hidden="true" /> Make it a subtask
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onSelect={onDelete}>
              <Trash2 aria-hidden="true" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </li>
  );
}
