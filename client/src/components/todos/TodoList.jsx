import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import { SquareCheckBig } from "lucide-react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { DashboardEmpty } from "@/components/dashboard/DashboardEmpty";
import { Frame, FramePanel } from "@/components/reui/frame";
import { CardLink } from "@/components/shared/CardLink";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { AddTodo } from "@/components/todos/AddTodo";
import { DeleteTodoDialog } from "@/components/todos/DeleteTodoDialog";
import { DoneTodos } from "@/components/todos/DoneTodos";
import { TodoFormSheet } from "@/components/todos/TodoFormSheet";
import { TodoRow } from "@/components/todos/TodoRow";
import { DASHBOARD_PAGE_SIZE } from "@/constants/dashboard/dashboard";
import { TODOS_PATH } from "@/constants/routes/tasksRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchTodos } from "@/services/todos/todosService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The low row when no to-do is open: all done, none written yet, or none found
function NoOpenTodos({ isSearching, hasDone }) {
  if (isSearching) return <p className="px-card py-4 text-muted-foreground">No open to-do matches that search.</p>;

  return (
    <DashboardEmpty picture={hasDone ? "all-caught-up" : "no-todos"}>
      <span className="font-semibold text-foreground">{hasDone ? "All done." : "Nothing on your list."}</span> Write down what
      you don't want to forget.
    </DashboardEmpty>
  );
}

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
    <FadeIn as="section" aria-labelledby="my-todos" className="min-w-0">
      <Frame>
        <DashboardCardHeading id="my-todos" icon={SquareCheckBig} title="My to-dos" count={openTodos.length}>
          {isOnDashboard ? (
            <CardLink to={TODOS_PATH}>All to-dos</CardLink>
          ) : (
            <div className="flex max-sm:w-full">
              <TableSearchInput value={searchQuery} onChange={setSearchQuery} placeholder="Search to-dos" disabled={todos.isPending} />
            </div>
          )}
        </DashboardCardHeading>

        <FramePanel className="p-0">
          {isOnDashboard || todos.error ? (
            <div className="space-y-3 border-b px-card py-2.5">
              {isOnDashboard ? <AddTodo /> : null}
              {todos.error ? <ErrorBanner message={todos.error.message} onRetry={() => void todos.refetch()} /> : null}
            </div>
          ) : null}

          {todos.isPending ? <RowsSkeleton rows={4} className="px-card" /> : null}

          {todos.data && openTodos.length === 0 ? <NoOpenTodos isSearching={isSearching} hasDone={doneTodos.length > 0} /> : null}

          {openTodos.length > 0 ? (
            <PagedList className="divide-y" rows={openTodos} renderRow={renderTodo} resetKey={searchQuery} pageSize={pageSize} />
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
        </FramePanel>
      </Frame>

      <AnimatePresence>
        {editingTodo ? <TodoFormSheet key="TodoFormSheet" todo={editingTodo} onClose={() => setEditingTodo(null)} /> : null}
        {deletingTodo ? <DeleteTodoDialog key="DeleteTodoDialog" todo={deletingTodo} open onOpenChange={() => setDeletingTodo(null)} /> : null}
      </AnimatePresence>
    </FadeIn>
  );
}
