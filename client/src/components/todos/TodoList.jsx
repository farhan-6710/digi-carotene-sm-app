import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SquareCheckBig } from "lucide-react";
import { Link } from "react-router";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { AddTodo } from "@/components/todos/AddTodo";
import { DeleteTodoDialog } from "@/components/todos/DeleteTodoDialog";
import { DoneTodos } from "@/components/todos/DoneTodos";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { TodoRow } from "@/components/todos/TodoRow";
import { TODOS_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { fetchTodos } from "@/services/todos/todosService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const DASHBOARD_LIMIT = 5;

// The signed-in member's own to-dos, on the tab My to-dos of Tasks. On the Dashboard only the first ones, without the search
export function TodoList({ isOnDashboard = false }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingTodo, setEditingTodo] = useState(null);
  const [deletingTodo, setDeletingTodo] = useState(null);

  // Fetch the to-dos using the to-dos API
  const todos = useQuery({ queryKey: QUERY_KEYS.TODOS, queryFn: fetchTodos });

  const isSearching = searchQuery.trim() !== "";
  const foundTodos = (todos.data ?? []).filter((todo) => matchesTableSearch(searchQuery, [todo.title, todo.description]));
  const openTodos = foundTodos.filter((todo) => todo.status !== "completed");
  const doneTodos = foundTodos.filter((todo) => todo.status === "completed");
  const shownTodos = isOnDashboard ? openTodos.slice(0, DASHBOARD_LIMIT) : openTodos;
  const renderTodo = (todo) => <TodoRow key={todo.id} todo={todo} onEdit={setEditingTodo} onDelete={setDeletingTodo} />;

  return (
    <section aria-labelledby="my-todos" className={cn("space-y-3 rounded-xl border bg-card p-4 sm:p-5", isOnDashboard && "h-full")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-todos" className="flex items-center gap-2.5 section-title">
          {isOnDashboard ? <SquareCheckBig className="size-4.5 text-muted-foreground" aria-hidden="true" /> : null}
          My to-dos
        </h2>
        {isOnDashboard ? null : (
          <TableSearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search to-dos" disabled={todos.isPending} />
        )}
      </div>

      <AddTodo />

      {todos.error ? <ErrorBanner message={todos.error.message} onRetry={() => void todos.refetch()} /> : null}

      {todos.isPending ? <RowsSkeleton rows={4} /> : null}

      {todos.data && openTodos.length === 0 ? (
        <p className="py-2 text-muted-foreground">
          {isSearching ? "No open to-do matches that search." : "No open to-dos. Write down what you don't want to forget."}
        </p>
      ) : null}

      {shownTodos.length > 0 ? <PagedList rows={shownTodos} renderRow={renderTodo} resetKey={searchQuery} /> : null}

      {openTodos.length > shownTodos.length ? (
        <Link to={TODOS_PATH} className="inline-block font-semibold text-primary hover:underline">
          See all {openTodos.length} to-dos
        </Link>
      ) : null}

      {doneTodos.length > 0 ? (
        <DoneTodos
          todos={doneTodos}
          renderTodo={renderTodo}
          searchQuery={searchQuery}
          isFound={isSearching && openTodos.length === 0}
        />
      ) : null}

      {editingTodo ? <TodoFormSheet todo={editingTodo} onClose={() => setEditingTodo(null)} /> : null}
      {deletingTodo ? <DeleteTodoDialog todo={deletingTodo} open onOpenChange={() => setDeletingTodo(null)} /> : null}
    </section>
  );
}
