import { ChevronDown } from "lucide-react";

import { TodoRow } from "@/components/todos/TodoRow";
import { cn } from "@/lib/utils";

// The completed to-dos under the open ones. Click the heading to show or hide them
export function CompletedTodos({ todos, isOpen, onToggle, onEdit, className }) {
  return (
    <div className={className}>
      <button
        type="button"
        className={cn(
          "flex w-full items-center gap-2 rounded-lg px-1 py-2.5 text-left",
          "text-xs font-semibold tracking-wide text-muted-foreground uppercase",
          "transition-colors hover:bg-muted/40 hover:text-foreground",
        )}
        aria-expanded={isOpen}
        onClick={onToggle}
      >
        <ChevronDown
          className={cn("size-3.5 shrink-0 transition-transform", !isOpen && "-rotate-90")}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1 truncate">Completed</span>
        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold tracking-normal text-muted-foreground normal-case tabular-nums">
          {todos.length}
        </span>
      </button>

      {isOpen ? (
        <div className="divide-y divide-border">
          {todos.map((todo) => (
            <TodoRow key={todo.id} todo={todo} onEdit={onEdit} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
