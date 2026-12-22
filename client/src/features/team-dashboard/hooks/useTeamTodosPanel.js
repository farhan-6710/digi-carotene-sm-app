import { useMemo, useState } from "react";

import { useTeamTodoDialog } from "@/features/team-dashboard/hooks/useTeamTodoDialog";
import { useTeamTodosQuery } from "@/features/team-dashboard/hooks/useTeamTodosQuery";
import { splitTodosByStatus } from "@/features/team-dashboard/utils/teamTodoFormUtils";
import { matchesListingSearch } from "@/shared/utils/listingSearch";

/** To-dos with search, open / completed groups and the add / edit dialog. */
export function useTeamTodosPanel() {
  const { todos, isLoading, setError, reload, teamMemberId } = useTeamTodosQuery();
  const dialog = useTeamTodoDialog({ teamMemberId, reload, setError });
  const [searchQuery, setSearchQuery] = useState("");
  const [completedOpen, setCompletedOpen] = useState(false);

  const filteredTodos = useMemo(
    () => todos.filter((todo) => matchesListingSearch(searchQuery, [todo.title, todo.description])),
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
