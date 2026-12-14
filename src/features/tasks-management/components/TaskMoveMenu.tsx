import { CalendarClock } from "lucide-react";

import { MOVE_TARGETS } from "@/features/tasks-management/constants/myTasks";
import type { TaskMoveMenuProps } from "@/features/tasks-management/types/myTasks";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";

/** The touch and keyboard way to do what dragging does. */
export function TaskMoveMenu({ task, onMove }: TaskMoveMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="mr-2 shrink-0" aria-label={`Move "${task.title}"`}>
          <CalendarClock className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {MOVE_TARGETS.map((target) => (
          <DropdownMenuItem key={target.id} onSelect={() => onMove(task, target.id)}>
            {target.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
