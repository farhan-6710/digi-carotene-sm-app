import { useMemo, useState } from "react";

import { useTeamTodoDialog } from "@/hooks/dashboard/useTeamTodoDialog";
import { useTeamTodosQuery } from "@/hooks/dashboard/useTeamTodosQuery";
import { splitTodosByStatus } from "@/utils/dashboard/teamTodoFormUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

/** To-dos with search, open / completed groups and the add / edit dialog. */
export function useTeamTodosPanel() {
  const { todos, isLoading, setError, reload, teamMemberId } = useTeamTodosQuery();
  const dialog = useTeamTodoDialog({ teamMemberId, reload, setError });
  const [searchQuery, setSearchQuery] = useState("");
  const [completedOpen, setCompletedOpen] = useState(false);

  const filteredTodos = useMemo(
    () => todos.filter((todo) => matchesTableSearch(searchQuery, [todo.title, todo.description])),
    [searchQuery, todos],
  );
  const { openTodos, completedTodos } = useMemo(() => splitTodosByStatus(filteredTodos), [filteredTodos]);

  // When search only hits completed items, expand that section so results are visible.
  const onlyCompletedMatch = openTodos.length === 0 && completedTodos.length > 0 && Boolean(searchQuery.trim());

  return {
    teamMemberId,
    isLoading,
    dialog,
    searchQuery,
    setSearchQuery,
    openTodos,
    completedTodos,
    hasAny: filteredTodos.length > 0,
    showCompleted: completedOpen || onlyCompletedMatch,
    toggleCompleted: () => setCompletedOpen((open) => !open),
  };
}
