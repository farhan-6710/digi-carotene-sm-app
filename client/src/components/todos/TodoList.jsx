import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { CompletedTodos } from "@/components/todos/CompletedTodos";
import { TodoFormDialog } from "@/components/todos/TodoFormDialog";
import { TodoListHeader } from "@/components/todos/TodoListHeader";
import { TodoRow } from "@/components/todos/TodoRow";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { fetchTodos } from "@/services/todos/todosService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The signed-in member's own to-dos, on the dashboard and in the Work panel of the header
export function TodoList({ listClassName, hideHeading = false }) {
  const { teamMemberId } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCompletedOpen, setIsCompletedOpen] = useState(false);

  // The form dialog. No to-do means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);

  // Fetch the to-dos using the to-dos API
  const todos = useQuery({ queryKey: QUERY_KEYS.TODOS, queryFn: fetchTodos });

  const openForm = (todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  const isSearching = searchQuery.trim() !== "";
  const shownTodos = (todos.data ?? []).filter((todo) => matchesTableSearch(searchQuery, [todo.title, todo.description]));
  const openTodos = shownTodos.filter((todo) => todo.status !== "completed");
  const completedTodos = shownTodos.filter((todo) => todo.status === "completed");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TodoListHeader
        hideHeading={hideHeading}
        canAdd={Boolean(teamMemberId)}
        onAdd={() => openForm(null)}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        isSearchDisabled={todos.isPending}
      />

      {todos.error ? (
        <div className="mt-4">
          <ErrorBanner message={todos.error.message} onRetry={() => void todos.refetch()} />
        </div>
      ) : null}

      {todos.isPending ? (
        <RowsSkeleton rows={4} />
      ) : todos.isLoadingError ? null : shownTodos.length === 0 ? (
        <p className="mt-4 py-6 text-center text-sm text-muted-foreground">
          {isSearching ? "No to-dos match that search." : "No to-dos yet. Add one to get started."}
        </p>
      ) : (
        <div className={cn("mt-3 overflow-y-auto pr-1", listClassName)}>
          {openTodos.length > 0 ? (
            <div className="divide-y divide-border">
              {openTodos.map((todo) => (
                <TodoRow key={todo.id} todo={todo} onEdit={openForm} />
              ))}
            </div>
          ) : (
            <p className="px-1 py-4 text-center text-sm text-muted-foreground">
              No open to-dos. Expand completed below, or add a new one.
            </p>
          )}

          {completedTodos.length > 0 ? (
            <CompletedTodos
              todos={completedTodos}
              // When a search finds only completed ones, show them without a click
              isOpen={isCompletedOpen || (isSearching && openTodos.length === 0)}
              onToggle={() => setIsCompletedOpen(!isCompletedOpen)}
              onEdit={openForm}
              className={openTodos.length > 0 ? "mt-1 border-t border-border pt-1" : undefined}
            />
          ) : null}
        </div>
      )}

      <TodoFormDialog todo={editingTodo} open={isFormOpen} onOpenChange={setIsFormOpen} />
    </div>
  );
}
