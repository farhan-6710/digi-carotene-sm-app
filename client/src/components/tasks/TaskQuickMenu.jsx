import { useState } from "react";
import { CalendarClock, CircleArrowRight, CircleX, Ellipsis, Pencil } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTaskAccess } from "@/hooks/tasks/useTaskAccess";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { getQuickDays } from "@/utils/tasks/taskListDrop";
import { availableTaskActions } from "@/utils/tasks/taskStatusActions";

// The "…" of a task in the list and on the board: its next steps, another day and "Edit". It works by keyboard and with a
// finger, where dragging does not. While the task saves the button turns, and stays so the keyboard keeps its place.
// One action alone is a button. Nothing when this person may not change the task
export function TaskQuickMenu({ task, changes, onEdit }) {
  const { teamMemberId, managesTask, canEditTask } = useTaskAccess();
  const [isOpen, setIsOpen] = useState(false);
  const isSaving = changes.savingId === task.id;
  const actions = availableTaskActions(task, { teamMemberId, isManager: managesTask(task) });
  const isClosed = task.status === "done" || task.status === "cancelled";
  const canEdit = canEditTask(task);
  const canMove = canEdit && !isClosed;
  if (!actions.length && !canEdit) return null;

  // Only one next step, or only "Edit": a button instead of the menu
  if (!canMove && actions.length + (canEdit ? 1 : 0) === 1) {
    const [step] = actions;
    const isCancel = step?.id === "cancel";
    const StepIcon = isCancel ? CircleX : CircleArrowRight;
    const Icon = step ? StepIcon : Pencil;
    const runAction = () => (step ? changes.status.changeStatus(task, step) : onEdit(task));

    return (
      <div onClick={stopRowClick} onKeyDown={stopRowClick}>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className={isCancel ? "touch-area relative text-destructive" : "touch-area relative"}
          aria-label={isSaving ? "Saving" : `${step?.label ?? "Edit"}: ${task.title}`}
          onClick={() => !isSaving && runAction()}
        >
          {isSaving ? <LoadingSpinner size="sm" /> : <Icon aria-hidden="true" />}
        </Button>
      </div>
    );
  }

  return (
    // A click or key in the menu must not open the task
    <div onClick={stopRowClick} onKeyDown={stopRowClick}>
      <DropdownMenu open={isOpen} onOpenChange={(open) => setIsOpen(open && !isSaving)}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" aria-label={isSaving ? "Saving" : `Change ${task.title}`}>
            {isSaving ? <LoadingSpinner size="sm" /> : <Ellipsis aria-hidden="true" />}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="max-h-(--radix-dropdown-menu-content-available-height) w-64 overflow-y-auto"
        >
          {actions.length ? <DropdownMenuLabel>Next step</DropdownMenuLabel> : null}
          {actions.map((action) => (
            <DropdownMenuItem
              key={action.id}
              className={action.id === "cancel" ? "text-destructive focus:text-destructive" : undefined}
              onSelect={() => changes.status.changeStatus(task, action)}
            >
              {action.label}
            </DropdownMenuItem>
          ))}
          {canMove ? (
            <>
              {actions.length ? <DropdownMenuSeparator /> : null}
              <DropdownMenuLabel>Move to</DropdownMenuLabel>
              <div className="flex">
                {getQuickDays(new Date()).map((day) => (
                  <DropdownMenuItem key={day.label} className="flex-1 justify-center whitespace-nowrap" onSelect={() => changes.moveToDay(task, day)}>
                    <span className="inline-block first-letter:uppercase">{day.label}</span>
                  </DropdownMenuItem>
                ))}
              </div>
              <DropdownMenuItem onSelect={() => changes.askForDay(task)}>
                <CalendarClock aria-hidden="true" /> Another day
              </DropdownMenuItem>
            </>
          ) : null}
          {canEdit ? (
            <>
              {actions.length || canMove ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem onSelect={() => onEdit(task)}>
                <Pencil aria-hidden="true" /> Edit task
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
