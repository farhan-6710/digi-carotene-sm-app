import { useEffect, useRef } from "react";

import { SEARCH_KIND_LABELS } from "@/constants/search/search";
import { cn } from "@/lib/utils";

// What the search found, in groups such as pages, tasks and clients
export function SearchResults({ results, activeIndex, isLoading, onSelect, onHover }) {
  const listRef = useRef(null);

  // Keep the chosen result in view while the arrow keys move
  useEffect(() => {
    listRef.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <div id="search-results" ref={listRef} role="listbox" aria-label="Search results" className="max-h-[50dvh] overflow-y-auto">
      {results.map((result, index) => (
        <div key={`${result.kind}-${result.id}`} role="presentation">
          {results[index - 1]?.kind === result.kind ? null : (
            <p className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground">{SEARCH_KIND_LABELS[result.kind]}</p>
          )}
          <button
            type="button"
            role="option"
            id={`search-result-${index}`}
            tabIndex={-1}
            aria-selected={index === activeIndex}
            onMouseEnter={() => onHover(index)}
            onClick={() => onSelect(result)}
            className={cn(
              "flex min-h-12.5 w-full md:min-h-11 cursor-pointer items-center justify-between gap-3 rounded-md px-2 text-left md:min-h-9.5",
              index === activeIndex && "bg-secondary text-secondary-foreground",
            )}
          >
            <span className="truncate font-medium">{result.label}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{result.hint}</span>
          </button>
        </div>
      ))}
      {isLoading ? <p className="px-2 py-3 text-sm text-muted-foreground">Searching…</p> : null}
      {!isLoading && results.length === 0 ? (
        <p className="px-2 py-6 text-center text-sm text-muted-foreground">Nothing found.</p>
      ) : null}
    </div>
  );
}
