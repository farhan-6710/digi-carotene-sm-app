import { useEffect, useMemo, useState } from "react";

import { TASK_SEARCH_DEBOUNCE_MS, TASK_SEARCH_MIN_CHARS } from "@/features/tasks-management/constants/taskSearch";
import type { TaskSearchResult } from "@/features/tasks-management/types/taskSearch";
import { cleanSearchTerm, toSearchResults } from "@/features/tasks-management/utils/taskSearchUtils";
import { searchTasksPeopleProjects } from "@/services/tasks/taskSearchService";
import { errorMessage } from "@/shared/utils/errorMessage";

/** Searches as you type, waiting for a short pause. Only the latest search is kept. */
export function useTaskSearch(query: string) {
  const term = useMemo(() => cleanSearchTerm(query), [query]);
  const isSearchable = term.length >= TASK_SEARCH_MIN_CHARS;
  const [results, setResults] = useState<TaskSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSearchable) return;
    let isCurrent = true;
    const timer = setTimeout(() => {
      setIsLoading(true);
      searchTasksPeopleProjects(term)
        .then((rows) => {
          if (!isCurrent) return;
          setResults(toSearchResults(rows, term));
          setError(null);
        })
        .catch((failure) => isCurrent && setError(errorMessage(failure, "Search failed.")))
        .finally(() => isCurrent && setIsLoading(false));
    }, TASK_SEARCH_DEBOUNCE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [isSearchable, term]);

  return { results: isSearchable ? results : [], isLoading: isSearchable && isLoading, error, isSearchable };
}
