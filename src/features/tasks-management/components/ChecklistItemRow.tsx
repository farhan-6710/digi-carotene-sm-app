import { GripVertical, ListTree, Trash2 } from "lucide-react";
import { useState } from "react";

import { CHECKLIST_DRAG_TYPE } from "@/features/tasks-management/constants/checklist";
import type { ChecklistItemRowProps } from "@/features/tasks-management/types/checklist";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import { Input } from "@/shared/ui/input";

export function ChecklistItemRow({
  item, canEdit, isDragging, isPending, onToggle, onRename, onRemove, onConvert, onDragStart, onDragEnd, onDropOn,
}: ChecklistItemRowProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const canChange = canEdit && !isPending;
  const commit = () => {
    if (draft !== null) onRename(item, draft);
    setDraft(null);
  };

  return (
    <li
      draggable={canChange && draft === null}
      onDragStart={(event) => {
        event.dataTransfer.setData(CHECKLIST_DRAG_TYPE, item.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart(item.id);
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => (canChange ? event.preventDefault() : undefined)}
      onDrop={(event) => {
        event.preventDefault();
        onDropOn(item.id);
      }}
      aria-busy={isPending}
      className={cn("flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1.5", (isDragging || isPending) && "opacity-60")}
    >
      {canEdit ? <GripVertical className="size-4 shrink-0 cursor-grab text-muted-foreground" aria-hidden /> : null}
      {isPending ? (
        <span role="status" aria-label="Saving" className="flex size-4 shrink-0 items-center justify-center"><LoadingSpinner size="sm" /></span>
      ) : (
        <Checkbox checked={item.is_done} disabled={!canEdit} onCheckedChange={() => onToggle(item)} aria-label={`Done: ${item.title}`} />
      )}
      {canEdit && draft !== null ? (
        <Input
          autoFocus aria-label="Rename item" className="h-8 min-w-0 flex-1" value={draft}
          onChange={(event) => setDraft(event.target.value)} onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
            if (event.key === "Escape") setDraft(null);
          }}
        />
      ) : (
        <button
          type="button" disabled={!canChange} onClick={() => setDraft(item.title)}
          className={cn("min-w-0 flex-1 break-words text-left text-sm", item.is_done && "text-muted-foreground line-through")}
        >
          {item.title}
        </button>
      )}
      {canEdit ? (
        <>
          <Button type="button" variant="ghost" size="icon" className="size-8" disabled={isPending} title="Make a subtask" aria-label={`Make "${item.title}" a subtask`} onClick={() => onConvert(item)}>
            <ListTree className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="size-8" disabled={isPending} title="Delete" aria-label={`Delete "${item.title}"`} onClick={() => onRemove(item)}>
            <Trash2 className="size-4" />
          </Button>
        </>
      ) : null}
    </li>
  );
}
