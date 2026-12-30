import { useState } from "react";
import { useMutation, useMutationState, useQuery, useQueryClient } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ChecklistItemRow } from "@/components/tasks/checklist/ChecklistItemRow";
import { DeleteChecklistItemDialog } from "@/components/tasks/checklist/DeleteChecklistItemDialog";
import { NewChecklistItemInput } from "@/components/tasks/checklist/NewChecklistItemInput";
import { SectionCard } from "@/components/shared/SectionCard";
import { SortableList } from "@/components/shared/SortableList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSaveOrder } from "@/hooks/shared/useSaveOrder";
import { fetchChecklist, updateChecklistItem, updateChecklistOrder } from "@/services/tasks/taskChecklistService";
import { showToast } from "@/utils/shared/showToast";

// Names the save of an item, so each row knows when it is being saved
const UPDATE_CHECKLIST_ITEM = ["update-checklist-item"];

// The private checklist of one person on a task: add, tick, rename, drag to another place, delete, turn into a subtask
export function TaskChecklist({ task, canEdit }) {
  const queryClient = useQueryClient();
  const [toDelete, setToDelete] = useState(null);

  // Fetch the items using the tasks API
  const checklistQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_CHECKLIST(task.id),
    queryFn: () => fetchChecklist(task.id),
  });
  const items = checklistQuery.data ?? [];
  const doneCount = items.filter((item) => item.is_done).length;
  const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
    items,
    saveIds: (ids) => updateChecklistOrder({ task_id: task.id, ids }),
    queryKey: QUERY_KEYS.TASK_CHECKLIST(task.id),
  });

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

  if (!canEdit && checklistQuery.isSuccess && items.length === 0) return null;

  return (
    <SectionCard
      title="My checklist"
      count={items.length > 0 ? `${doneCount} of ${items.length} done` : undefined}
      description="Only you see it."
    >
      {checklistQuery.isError ? (
        <ErrorBanner message={checklistQuery.error.message} onRetry={() => void checklistQuery.refetch()} />
      ) : null}
      {canEdit && checklistQuery.data ? <NewChecklistItemInput taskId={task.id} /> : null}
      {checklistQuery.isPending ? <RowsSkeleton rows={2} /> : null}
      {items.length > 0 ? (
        <SortableList
          items={sortedItems}
          getLabel={(item) => item.title}
          canSort={canEdit}
          disabled={isSavingOrder}
          onSort={saveOrder}
          rowClassName="py-1.5"
          renderRow={(item) => (
            <ChecklistItemRow
              item={item}
              taskId={task.id}
              canEdit={canEdit}
              isSaving={savingIds.includes(item.id)}
              onChange={(data) => updateMutation.mutate({ id: item.id, data })}
              onDelete={() => setToDelete(item)}
            />
          )}
        />
      ) : null}
      <DeleteChecklistItemDialog item={toDelete} taskId={task.id} onClose={() => setToDelete(null)} />
    </SectionCard>
  );
}
