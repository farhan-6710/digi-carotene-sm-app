import { TASK_SEARCH_GROUP_LABELS } from "@/features/tasks-management/constants/taskSearch";
import type { TaskSearchResultsProps } from "@/features/tasks-management/types/taskSearch";
import { searchEmptyMessage } from "@/features/tasks-management/utils/taskSearchUtils";
import { cn } from "@/shared/lib/utils";

export function TaskSearchResults({ results, activeIndex, isLoading, query, onSelect, onHover }: TaskSearchResultsProps) {
  if (results.length === 0) {
    return (
      <p className="px-2 py-6 text-center text-sm text-muted-foreground">{searchEmptyMessage(isLoading, query)}</p>
    );
  }

  return (
    <ul role="listbox" aria-label="Search results" className="max-h-80 overflow-y-auto" onWheel={(event) => event.stopPropagation()}>
      {results.map((result, index) => (
        <li key={`${result.kind}-${result.id}`} role="presentation">
          {index === 0 || results[index - 1].kind !== result.kind ? (
            <p className="px-2 pt-2 pb-1 text-xs font-semibold text-muted-foreground">{TASK_SEARCH_GROUP_LABELS[result.kind]}</p>
          ) : null}
          <button
            type="button"
            role="option"
            aria-selected={index === activeIndex}
            onMouseEnter={() => onHover(index)}
            onClick={() => onSelect(result)}
            className={cn(
              "flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm",
              index === activeIndex && "bg-muted",
            )}
          >
            <span className="truncate font-medium text-foreground">{result.label}</span>
            <span className="shrink-0 text-xs text-muted-foreground">{result.hint}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
