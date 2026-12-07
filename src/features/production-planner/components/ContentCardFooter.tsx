import { Copy, Pencil, Trash2 } from "lucide-react";

import type { ContentCardFooterProps } from "@/features/production-planner/types/contentCard";
import { Button } from "@/shared/ui/button";

/** Edit / Duplicate / Delete, or Cancel / Save while editing. */
export function ContentCardFooter({
  isEditing,
  isSaving,
  canSave,
  showMutations,
  onEdit,
  onCancel,
  onSave,
  onDuplicate,
  onDelete,
}: ContentCardFooterProps) {
  return (
    <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 px-4 py-3 sm:px-5">
      {isEditing ? (
        <>
          <Button variant="outline" size="sm" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
          <Button size="sm" onClick={onSave} disabled={isSaving || !canSave}>
            {isSaving ? "Saving..." : "Save"}
          </Button>
        </>
      ) : (
        <>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Pencil className="mr-1.5 size-3.5" />
            Edit
          </Button>
          {showMutations ? (
            <>
              <Button variant="outline" size="sm" disabled={isSaving} onClick={onDuplicate}>
                <Copy className="mr-1.5 size-3.5" />
                Duplicate
              </Button>
              <Button variant="destructive-outline" size="sm" onClick={onDelete} disabled={isSaving}>
                <Trash2 className="mr-1.5 size-3.5" />
                Delete
              </Button>
            </>
          ) : null}
        </>
      )}
    </footer>
  );
}
