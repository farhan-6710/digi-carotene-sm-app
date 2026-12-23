import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { SquareCheckBig } from "lucide-react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { DashboardCardLink } from "@/components/dashboard/DashboardCardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { AddTodo } from "@/components/todos/AddTodo";
import { DeleteTodoDialog } from "@/components/todos/DeleteTodoDialog";
import { DoneTodos } from "@/components/todos/DoneTodos";
import { NoOpenTodos } from "@/components/todos/NoOpenTodos";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { TodoRow } from "@/components/todos/TodoRow";
import { DASHBOARD_PAGE_SIZE } from "@/constants/dashboard/dashboard";
import { TODOS_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { fetchTodos } from "@/services/todos/todosService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The signed-in member's own to-dos, on the tab My to-dos of Tasks. On the Dashboard five on a page, with a line to add one
// instead of the search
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
  const pageSize = isOnDashboard ? DASHBOARD_PAGE_SIZE : undefined;
  const renderTodo = (todo) => <TodoRow key={todo.id} todo={todo} onEdit={setEditingTodo} onDelete={setDeletingTodo} />;

  return (
    <FadeIn as="section" aria-labelledby="my-todos" className={cn("flex min-w-0 flex-col raised-card", isOnDashboard && "h-full")}>
      <DashboardCardHeading id="my-todos" icon={SquareCheckBig} title="My to-dos" count={openTodos.length}>
        {isOnDashboard ? (
          <DashboardCardLink to={TODOS_PATH}>All to-dos</DashboardCardLink>
        ) : (
          <div className="flex max-sm:w-full">
            <TableSearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search to-dos" disabled={todos.isPending} />
          </div>
        )}
      </DashboardCardHeading>

      {isOnDashboard || todos.error ? (
        <div className="space-y-3 border-b px-4 pt-1 pb-4 sm:px-5">
          {isOnDashboard ? <AddTodo /> : null}
          {todos.error ? <ErrorBanner message={todos.error.message} onRetry={() => void todos.refetch()} /> : null}
        </div>
      ) : null}

      {todos.isPending ? <RowsSkeleton rows={4} className="px-4 sm:px-5" /> : null}

      {todos.data && openTodos.length === 0 ? <NoOpenTodos isSearching={isSearching} hasDone={doneTodos.length > 0} /> : null}

      {openTodos.length > 0 ? (
        <PagedList className="flex-1 divide-y" rows={openTodos} renderRow={renderTodo} resetKey={searchQuery} pageSize={pageSize} />
      ) : null}

      {doneTodos.length > 0 ? (
        <DoneTodos
          todos={doneTodos}
          renderTodo={renderTodo}
          searchQuery={searchQuery}
          pageSize={pageSize}
          isFound={isSearching && openTodos.length === 0}
        />
      ) : null}

      <AnimatePresence>
        {editingTodo ? <TodoFormSheet key="TodoFormSheet" todo={editingTodo} onClose={() => setEditingTodo(null)} /> : null}
        {deletingTodo ? <DeleteTodoDialog key="DeleteTodoDialog" todo={deletingTodo} open onOpenChange={() => setDeletingTodo(null)} /> : null}
      </AnimatePresence>
    </FadeIn>
  );
}
