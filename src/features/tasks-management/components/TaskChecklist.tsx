import { Lock } from "lucide-react";
import { useState } from "react";
import { TaskPanel } from "@/features/tasks-management/components/TaskPanel";

import { ChecklistItemRow } from "@/features/tasks-management/components/ChecklistItemRow";
import { useTaskChecklist } from "@/features/tasks-management/hooks/useTaskChecklist";
import type { ChecklistItem, TaskChecklistProps } from "@/features/tasks-management/types/checklist";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { RowsSkeleton } from "@/shared/components/skeletons/RowsSkeleton";
import { Input } from "@/shared/ui/input";

export function TaskChecklist({ task, canEdit }: TaskChecklistProps) {
  const checklist = useTaskChecklist(task);
  const [title, setTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<ChecklistItem | null>(null);
  const { items, progress, isLoading, error } = checklist;

  if (!canEdit && !isLoading && !error && items.length === 0) return null;

  const submit = async () => {
    if (!title.trim() || isAdding) return;
    setIsAdding(true);
    if (await checklist.add(title)) setTitle("");
    setIsAdding(false);
  };

  return (
    <TaskPanel
      title="Checklist"
      count={progress.total > 0 ? `${progress.done}/${progress.total}` : undefined}
      aside={
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Lock className="size-3.5" aria-hidden="true" /> Only you see these
        </span>
      }
    >
      {error ? <ErrorBanner message={error} /> : null}
      {canEdit ? (
        <Input
          aria-label="Add checklist item" placeholder="Add an item and press Enter" value={title} disabled={isAdding}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => (event.key === "Enter" ? void submit() : undefined)}
        />
      ) : null}
      {isAdding ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><LoadingSpinner size="sm" /> Adding…</p>
      ) : null}
      {isLoading && items.length === 0 ? <RowsSkeleton rows={2} /> : null}
      {!isLoading && !error && items.length === 0 ? <p className="text-sm text-muted-foreground">No items yet. Items you add are private to you.</p> : null}
      <ul className="space-y-1.5">
        {items.map((item) => (
          <ChecklistItemRow
            key={item.id} item={item} canEdit={canEdit} isDragging={dragId === item.id} isPending={checklist.isPending(item)}
            onToggle={checklist.toggle} onRename={checklist.rename} onRemove={setToDelete} onConvert={checklist.convert}
            onDragStart={setDragId} onDragEnd={() => setDragId(null)}
            onDropOn={(targetId) => {
              if (dragId) void checklist.move(dragId, targetId);
              setDragId(null);
            }}
          />
        ))}
      </ul>
      <ConfirmationModal
        open={Boolean(toDelete)} onOpenChange={(open) => (open ? undefined : setToDelete(null))}
        title="Delete this item?" description={`"${toDelete?.title ?? ""}" will be removed from the checklist.`}
        confirmLabel="Delete" confirmVariant="destructive" loading={toDelete ? checklist.isPending(toDelete) : false}
        onConfirm={async () => {
          if (toDelete) await checklist.remove(toDelete);
          setToDelete(null);
        }}
      />
    </TaskPanel>
  );
}
