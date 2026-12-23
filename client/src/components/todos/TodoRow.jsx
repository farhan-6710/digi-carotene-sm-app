import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { updateTodo } from "@/services/todos/todosService";
import { showToast } from "@/utils/shared/showToast";
import { daysFromToday, dayText } from "@/utils/dashboard/dayText";
import { END_OF_DAY_TIME } from "@/utils/todos/todoFormUtils";

// One to-do: tick it, click its text to edit it. "More" has Edit and Delete
export function TodoRow({ todo, onEdit, onDelete }) {
  const queryClient = useQueryClient();
  const isDone = todo.status === "completed";
  const isLate = !isDone && daysFromToday(todo.eta_date) < 0;
  const dueText = [dayText(todo.eta_date), todo.eta_time !== END_OF_DAY_TIME && todo.eta_time].filter(Boolean).join(", ");

  // Tick or untick it. After a tick it moves to "Done", so the message has "Undo"
  const tickMutation = useMutation({
    mutationFn: (isTicked) => updateTodo(todo.id, { status: isTicked ? "completed" : "pending" }),
    onSuccess: (_todo, isTicked) => {
      const undo = { action: { label: "Undo", onClick: () => tickMutation.mutate(false) } };
      if (isTicked) showToast("success", `Done: ${todo.title}`, undo);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TODOS });
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <li className="flex items-start gap-3 py-2.5">
      <Checkbox
        className="mt-0.5"
        checked={tickMutation.isPending ? tickMutation.variables : isDone}
        onCheckedChange={(isTicked) => tickMutation.mutate(isTicked)}
        disabled={tickMutation.isPending}
        aria-label={isDone ? `Not done yet: ${todo.title}` : `Done: ${todo.title}`}
      />
      <button
        type="button"
        onClick={() => onEdit(todo)}
        className="min-w-0 flex-1 cursor-pointer rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <span className={cn("block wrap-anywhere", isDone && "text-muted-foreground line-through")}>{todo.title}</span>
        {todo.description ? (
          <span className="line-clamp-2 text-xs text-muted-foreground">{todo.description}</span>
        ) : null}
        <span
          className={cn(
            "block text-xs first-letter:uppercase",
            isLate ? "font-semibold text-destructive" : "text-muted-foreground",
          )}
        >
          {isLate ? `late since ${dueText}` : dueText}
        </span>
      </button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={`More for ${todo.title}`}>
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
    </li>
  );
}
