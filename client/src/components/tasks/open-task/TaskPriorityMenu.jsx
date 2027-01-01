import { Check, ChevronDown } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { cn } from "@/lib/utils";

// The priority of an open task as a button that opens the choices. quickEdit: what useQuickTaskEdit returns
export function TaskPriorityMenu({ task, quickEdit }) {
  const { saving, isSaving, save } = quickEdit;
  const priority = saving.priority ?? task.priority;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="font-normal"
          disabled={isSaving}
          aria-label={`Priority: ${TASK_PRIORITY_LABELS[priority]}. Change it`}
        >
          <TaskPriorityText priority={priority} />
          {saving.priority ? <LoadingSpinner size="sm" className="text-current" /> : <ChevronDown className="opacity-60" aria-hidden="true" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-40">
        <DropdownMenuLabel>Change priority</DropdownMenuLabel>
        {TASK_PRIORITIES.map((id) => (
          <DropdownMenuItem
            key={id}
            disabled={id === priority}
            className={cn(id === priority && "bg-chosen data-disabled:opacity-100")}
            onSelect={() => save({ priority: id }, { priority: task.priority })}
          >
            <span className="flex-1">{TASK_PRIORITY_LABELS[id]}</span>
            {id === priority ? <Check className="text-primary" aria-hidden="true" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
