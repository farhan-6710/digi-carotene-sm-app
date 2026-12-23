import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS } from "@/constants/search/search";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchSearchResults } from "@/services/search/searchService";
import { cleanSearchTerm, findPages, toSearchResults } from "@/utils/search/searchResults";

const NO_RESULTS = [];

// Finds pages at once, and with findsRecords also tasks, people, projects, clients and leads after a short pause
export function useSearch(text, pages, findsRecords) {
  const { can } = usePermissions();
  const term = cleanSearchTerm(text);
  const isSearchable = findsRecords && term.length >= SEARCH_MIN_CHARS;
  const [searchedTerm, setSearchedTerm] = useState("");

  // Wait until the typing stops
  useEffect(() => {
    const timer = setTimeout(() => setSearchedTerm(term), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term]);

  // Search using the search API. The results of the last search stay until the new ones are there
  const { data, error, isFetching } = useQuery({
    queryKey: QUERY_KEYS.SEARCH(searchedTerm),
    queryFn: () => fetchSearchResults(searchedTerm),
    enabled: findsRecords && searchedTerm.length >= SEARCH_MIN_CHARS,
    placeholderData: keepPreviousData,
  });
  const foundPages = useMemo(() => findPages(pages, text), [pages, text]);
  const foundRecords = isSearchable && data ? toSearchResults(data, searchedTerm, can) : NO_RESULTS;

  return {
    results: [...foundPages, ...foundRecords],
    isLoading: isSearchable && (isFetching || term !== searchedTerm),
    error: isSearchable ? error?.message : undefined,
    isSearchable,
  };
}
