import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";

import { DeleteTodoDialog } from "@/components/todos/DeleteTodoDialog";
import { Button } from "@/components/ui/button";
import { TODO_STATUS_DOT_CLASS, TODO_STATUS_LABELS } from "@/constants/todos/todoStatuses";
import { cn } from "@/lib/utils";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";

// One to-do with its edit button. A completed one can also be deleted here
export function TodoRow({ todo, onEdit }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [year, month, day] = todo.eta_date.split("-").map(Number);

  return (
    <>
      <div className="flex items-start gap-3 px-1 py-3">
        <span
          className={cn("mt-1.5 size-2 shrink-0 rounded-full", TODO_STATUS_DOT_CLASS[todo.status])}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-medium text-foreground">{todo.title}</p>
            <span className="shrink-0 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              {TODO_STATUS_LABELS[todo.status]}
            </span>
          </div>
          {todo.description ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{todo.description}</p>
          ) : null}
          <p className="mt-1.5 font-mono text-xs text-muted-foreground">
            {formatPostScheduleLabel(year, month, day, todo.eta_time)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            aria-label="Edit to-do"
            onClick={() => onEdit(todo)}
          >
            <Pencil className="size-3.5" />
          </Button>
          {todo.status === "completed" ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 text-muted-foreground hover:bg-muted/60 hover:text-destructive"
              aria-label="Delete to-do"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      <DeleteTodoDialog todo={todo} open={isDeleteOpen} onOpenChange={setIsDeleteOpen} />
    </>
  );
}
