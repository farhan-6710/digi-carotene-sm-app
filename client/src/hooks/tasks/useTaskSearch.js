import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { TASK_SEARCH_DEBOUNCE_MS, TASK_SEARCH_MIN_CHARS } from "@/constants/tasks/taskSearch";
import { searchTasks } from "@/services/tasks/tasksService";
import { cleanSearchTerm, toSearchResults } from "@/utils/tasks/taskSearchUtils";

const NO_RESULTS = [];

// Searches tasks, people and projects while the person types, after a short pause
export function useTaskSearch(text) {
  const term = cleanSearchTerm(text);
  const isSearchable = term.length >= TASK_SEARCH_MIN_CHARS;
  const [searchedTerm, setSearchedTerm] = useState("");

  // Wait until the typing stops
  useEffect(() => {
    const timer = setTimeout(() => setSearchedTerm(term), TASK_SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term]);

  // Search using the tasks API. The results of the last search stay until the new ones are there
  const { data, error, isFetching } = useQuery({
    queryKey: QUERY_KEYS.TASK_SEARCH(searchedTerm),
    queryFn: () => searchTasks(searchedTerm),
    enabled: searchedTerm.length >= TASK_SEARCH_MIN_CHARS,
    placeholderData: keepPreviousData,
  });
  const results = useMemo(() => (data ? toSearchResults(data, searchedTerm) : NO_RESULTS), [data, searchedTerm]);

  return {
    results: isSearchable ? results : NO_RESULTS,
    isLoading: isSearchable && (isFetching || term !== searchedTerm),
    error: isSearchable ? error?.message : undefined,
    isSearchable,
  };
}
