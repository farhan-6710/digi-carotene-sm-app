import { useState } from "react";
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ChecklistItemRow } from "@/components/tasks/ChecklistItemRow";
import { DeleteChecklistItemDialog } from "@/components/tasks/DeleteChecklistItemDialog";
import { NewChecklistItemInput } from "@/components/tasks/NewChecklistItemInput";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { UPDATE_CHECKLIST_ITEM } from "@/constants/tasks/checklist";
import { fetchChecklist, updateChecklistItem } from "@/services/tasks/taskChecklistService";
import { showToast } from "@/utils/shared/showToast";
import { checklistProgress, nextSortOrder, orderForDrop, sortChecklist } from "@/utils/tasks/checklistOrder";

// The private checklist of one person on a task: add, tick, rename, drag to another place, delete, turn into a subtask
export function TaskChecklist({ task, canEdit }) {
  const queryClient = useQueryClient();
  const [dragId, setDragId] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  // Fetch the items using the tasks API
  const checklistQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_CHECKLIST(task.id),
    queryFn: () => fetchChecklist(task.id),
  });
  const items = sortChecklist(checklistQuery.data ?? []);
  const progress = checklistProgress(items);

  // Save an item. Several can save at the same time, and each of their rows shows a spinner
  const updateMutation = useMutation({
    mutationKey: UPDATE_CHECKLIST_ITEM,
    mutationFn: ({ id, data }) => updateChecklistItem(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_CHECKLIST(task.id) }),
    onError: (error) => showToast("error", error.message),
  });
  const savingIds = useMutationState({
    filters: { mutationKey: UPDATE_CHECKLIST_ITEM, status: "pending" },
    select: (mutation) => mutation.state.variables.id,
  });

  // The dragged item takes the place of the one it was dropped on
  function dropOn(targetId) {
    const sort_order = orderForDrop(items, dragId, targetId);
    if (sort_order !== null) updateMutation.mutate({ id: dragId, data: { sort_order } });
    setDragId(null);
  }

  if (!canEdit && checklistQuery.isSuccess && items.length === 0) return null;

  return (
    <TaskPanel
      title="Private checklist"
      count={progress.total > 0 ? `${progress.done} of ${progress.total} done` : undefined}
      description="Small steps for yourself. Nobody else sees them."
    >
      {checklistQuery.isError ? (
        <ErrorBanner message={checklistQuery.error.message} onRetry={() => void checklistQuery.refetch()} />
      ) : null}
      {canEdit && checklistQuery.data ? (
        <NewChecklistItemInput taskId={task.id} sortOrder={nextSortOrder(items)} />
      ) : null}
      {checklistQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {items.length > 0 ? (
        <ul className="divide-y">
          {items.map((item) => (
            <ChecklistItemRow
              key={item.id}
              item={item}
              taskId={task.id}
              canEdit={canEdit}
              isDragging={dragId === item.id}
              isSaving={savingIds.includes(item.id)}
              onChange={(data) => updateMutation.mutate({ id: item.id, data })}
              onDelete={() => setToDelete(item)}
              onDragStart={() => setDragId(item.id)}
              onDragEnd={() => setDragId(null)}
              onDropOn={() => dropOn(item.id)}
            />
          ))}
        </ul>
      ) : null}
      <DeleteChecklistItemDialog item={toDelete} taskId={task.id} onClose={() => setToDelete(null)} />
    </TaskPanel>
  );
}
