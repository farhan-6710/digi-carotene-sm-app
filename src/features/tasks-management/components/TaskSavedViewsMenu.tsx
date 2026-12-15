import { Bookmark, Trash2 } from "lucide-react";
import { useState } from "react";

import { TaskSaveViewDialog } from "@/features/tasks-management/components/TaskSaveViewDialog";
import { TASK_SYSTEM_VIEWS } from "@/features/tasks-management/constants/taskViews";
import type { TaskSavedView, TaskSavedViewsMenuProps } from "@/features/tasks-management/types/taskViews";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

export function TaskSavedViewsMenu({ views, teamMemberId, canDeleteShared, isSaving, onApply, onSave, onDelete }: TaskSavedViewsMenuProps) {
  const [isNaming, setIsNaming] = useState(false);
  const [toDelete, setToDelete] = useState<TaskSavedView | null>(null);
  const mine = views.filter((view) => view.team_member_id === teamMemberId);
  const shared = views.filter((view) => view.team_member_id !== teamMemberId);

  const row = (view: TaskSavedView, canDelete: boolean) => (
    <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)} className="justify-between">
      <span className="truncate">{view.name}{view.shared && view.team_member_id === teamMemberId ? " · shared" : ""}</span>
      {canDelete ? (
        <button
          type="button"
          aria-label={`Delete view ${view.name}`}
          className="rounded p-1 text-muted-foreground hover:text-destructive"
          onClick={(event) => {
            event.stopPropagation();
            event.preventDefault();
            setToDelete(view);
          }}
        >
          <Trash2 className="size-3.5" />
        </button>
      ) : null}
    </DropdownMenuItem>
  );

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg text-xs">
            <Bookmark aria-hidden="true" />
            Views
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>System views</DropdownMenuLabel>
          {TASK_SYSTEM_VIEWS.map((view) => (
            <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)}>{view.name}</DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>My views</DropdownMenuLabel>
          {mine.length === 0 ? <p className="px-2 py-1.5 text-xs text-muted-foreground">No saved views yet.</p> : mine.map((view) => row(view, true))}
          {shared.length > 0 ? <DropdownMenuLabel>Shared with the team</DropdownMenuLabel> : null}
          {shared.map((view) => row(view, canDeleteShared))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setIsNaming(true)}>Save current view…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <TaskSaveViewDialog open={isNaming} isSaving={isSaving} onOpenChange={setIsNaming} onSave={onSave} />
      <ConfirmationModal
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete saved view?"
        description={`"${toDelete?.name ?? ""}" will be removed${toDelete?.shared ? " for everyone it was shared with" : ""}.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          if (toDelete && (await onDelete(toDelete))) setToDelete(null);
        }}
      />
    </>
  );
}
