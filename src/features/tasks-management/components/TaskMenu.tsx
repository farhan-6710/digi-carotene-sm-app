import { Copy, Link2, MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";

import { buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import type { TaskMenuBusy, TaskMenuProps } from "@/features/tasks-management/types/taskView";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { showToast } from "@/shared/utils/showToast";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";

export function TaskMenu({ taskKey, onDelete, onDuplicate }: TaskMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  /** The menu action in flight: the trigger shows a spinner and the delete confirm stays open. */
  const [busy, setBusy] = useState<TaskMenuBusy>(null);

  const runBusy = async (kind: TaskMenuBusy, work?: () => Promise<void>) => {
    setBusy(kind);
    try {
      await work?.();
    } finally {
      setBusy(null);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${window.location.origin}${buildTaskDetailPath(taskKey)}`);
    showToast("success", "Link copied.");
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="More actions" aria-busy={busy !== null} disabled={busy !== null}>
            {busy ? <LoadingSpinner size="sm" /> : <MoreHorizontal className="size-4" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void copyLink()}>
            <Link2 className="mr-2 size-4" /> Copy link
          </DropdownMenuItem>
          {onDuplicate ? (
            <DropdownMenuItem onSelect={() => void runBusy("duplicate", onDuplicate)}>
              <Copy className="mr-2 size-4" /> Duplicate
            </DropdownMenuItem>
          ) : null}
          {onDelete ? (
            <DropdownMenuItem onSelect={() => setIsConfirmOpen(true)}>
              <Trash2 className="mr-2 size-4" /> Delete
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete task?"
        description="Its subtasks and comments are deleted too. This cannot be undone."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={busy === "delete"}
        onConfirm={async () => {
          await runBusy("delete", onDelete);
          setIsConfirmOpen(false);
        }}
      />
    </>
  );
}
