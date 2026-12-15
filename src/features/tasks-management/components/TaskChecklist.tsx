import { useState } from "react";

import { ChecklistItemRow } from "@/features/tasks-management/components/ChecklistItemRow";
import { useTaskChecklist } from "@/features/tasks-management/hooks/useTaskChecklist";
import type { ChecklistItem, TaskChecklistProps } from "@/features/tasks-management/types/checklist";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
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
    <section className="space-y-3" aria-label="Checklist">
      <h3 className="text-sm font-semibold text-foreground">
        Checklist{progress.total > 0 ? <span className="ml-2 font-normal text-muted-foreground">{progress.done}/{progress.total}</span> : null}
      </h3>
      {error ? <ErrorBanner message={error} /> : null}
      {canEdit ? (
        <Input
          aria-label="Add checklist item" placeholder="Add an item and press Enter" value={title} disabled={isAdding}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => (event.key === "Enter" ? void submit() : undefined)}
        />
      ) : null}
      {isLoading && items.length === 0 ? <LoadingSpinner /> : null}
      {!isLoading && !error && items.length === 0 ? <p className="text-sm text-muted-foreground">No items yet.</p> : null}
      <ul className="space-y-1.5">
        {items.map((item) => (
          <ChecklistItemRow
            key={item.id} item={item} canEdit={canEdit} isDragging={dragId === item.id}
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
        confirmLabel="Delete" confirmVariant="destructive"
        onConfirm={async () => {
          if (toDelete) await checklist.remove(toDelete);
          setToDelete(null);
        }}
      />
    </section>
  );
}
