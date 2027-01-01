import { useState } from "react";
import { Trash2 } from "lucide-react";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { formatBulkDeleteMessage } from "@/utils/shared/bulkDeleteMessage";
import { Button } from "@/components/ui/button";

// The delete button above a table when rows are ticked. It asks first
export function BulkDeleteBar({
  selectedCount,
  singularLabel,
  pluralLabel,
  isDeleting = false,
  onClear,
  onConfirmDelete,
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (selectedCount <= 0) return null;

  return (
    <>
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">
        <span className="text-xs font-semibold text-muted-foreground">
          {selectedCount} selected
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDeleting}
          onClick={onClear}
        >
          Clear
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={isDeleting}
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2 className="size-3.5" />
          Delete
        </Button>
      </div>

      <DeleteConfirmationModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete selected?"
        description="This cannot be undone."
        loading={isDeleting}
        onConfirm={async () => {
          await onConfirmDelete();
          setConfirmOpen(false);
        }}
      >
        <p className="text-center font-semibold text-destructive">
          {formatBulkDeleteMessage(selectedCount, singularLabel, pluralLabel)}
        </p>
      </DeleteConfirmationModal>
    </>
  );
}
