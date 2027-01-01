import { useMutation, useQueryClient } from "@tanstack/react-query";
import { m } from "framer-motion";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/reui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { END_OF_DAY_TIME } from "@/constants/tasks/taskForm";
import { TODO_MOTION } from "@/constants/todos/todoMotion";
import { updateTodo } from "@/services/todos/todosService";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { showToast } from "@/utils/shared/showToast";
import { daysFromToday, dayText } from "@/utils/shared/dayText";

// The day it is due: overdue in red, today in amber
function TodoDay({ day, isLate, isToday }) {
  if (isLate) return <Badge variant="destructive-light">Overdue, {dayText(day)}</Badge>;
  if (isToday) return <Badge variant="warning-light">Today</Badge>;
  return <span className="first-letter:uppercase">{dayText(day)}</span>;
}

// One to-do: tick it, click its text to edit it. "More" has Edit and Delete. On a phone the due date stands below the text
export function TodoRow({ todo, onEdit, onDelete }) {
  const queryClient = useQueryClient();
  const isDone = todo.status === "completed";
  const daysLeft = daysFromToday(todo.eta_date);
  const isLate = !isDone && daysLeft < 0;

  // Tick or untick it. After a tick it moves to "Done", so the message has "Undo"
  const tickMutation = useMutation({
    mutationFn: (ticked) => updateTodo(todo.id, { status: ticked ? "completed" : "pending" }),
    onSuccess: (_todo, ticked) => {
      const undo = { action: { label: "Undo", onClick: () => tickMutation.mutate(false) } };
      if (ticked) showToast("success", `Done: ${todo.title}`, undo);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS });
    },
    onError: (error) => showToast("error", error.message),
  });

  // Show the tick at once, and keep it while the row moves to "Done"
  const isTicked = tickMutation.isPending || tickMutation.isSuccess ? tickMutation.variables : isDone;

  return (
    <m.li className="overflow-hidden" {...TODO_MOTION}>
      <div className="flex items-start gap-3 px-card py-1.5 transition-colors hover:bg-accent/50">
        <Checkbox
          className="mt-1.5"
          checked={isTicked}
          onCheckedChange={(ticked) => tickMutation.mutate(ticked)}
          disabled={tickMutation.isPending}
          aria-label={isDone ? `Not done yet: ${todo.title}` : `Done: ${todo.title}`}
        />
        <button
          type="button"
          onClick={() => onEdit(todo)}
          className="flex min-h-8 min-w-0 flex-1 cursor-pointer flex-col items-start justify-between gap-x-3 gap-y-0.5 rounded-sm py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary sm:flex-row"
        >
          <span className="min-w-0">
            <span data-done={isTicked} className="done-line wrap-anywhere data-[done=true]:text-muted-foreground">
              {todo.title}
            </span>
            {todo.description ? (
              <span className="line-clamp-2 text-xs wrap-anywhere text-muted-foreground">{todo.description}</span>
            ) : null}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground sm:flex-col sm:items-end">
            <TodoDay day={todo.eta_date} isLate={isLate} isToday={!isDone && daysLeft === 0} />
            {todo.eta_time && todo.eta_time !== END_OF_DAY_TIME ? (
              <span className="max-sm:before:mr-1 max-sm:before:content-['·']">{keepTimeTogether(todo.eta_time)}</span>
            ) : null}
          </span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-foreground" aria-label={`More for ${todo.title}`}>
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onSelect={() => onEdit(todo)}>
              <Pencil aria-hidden="true" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem className="text-destructive" onSelect={() => onDelete(todo)}>
              <Trash2 aria-hidden="true" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </m.li>
  );
}
