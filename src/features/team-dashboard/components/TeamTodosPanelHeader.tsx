import { Plus, Search } from "lucide-react";

import { teamTodosCardConfig } from "@/features/team-dashboard/constants/teamTodosDirectory";
import type { TeamTodosPanelHeaderProps } from "@/features/team-dashboard/types/teamTodoForm";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";

/** Title, Add button and search box above the to-do list. */
export function TeamTodosPanelHeader({
  hideHeading,
  canAdd,
  onAdd,
  searchQuery,
  onSearchQueryChange,
  isLoading,
}: TeamTodosPanelHeaderProps) {
  return (
    <>
      <div
        className={cn(
          "flex items-start justify-between gap-3",
          hideHeading && "pt-1",
        )}
      >
        {hideHeading ? (
          <div className="min-w-0 flex-1" />
        ) : (
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground">
              {teamTodosCardConfig.title}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {teamTodosCardConfig.description}
            </p>
          </div>
        )}
        <Button
          type="button"
          size="sm"
          className="shrink-0 rounded-full"
          disabled={!canAdd}
          onClick={onAdd}
        >
          <Plus className="mr-1.5 size-3.5" />
          Add
        </Button>
      </div>

      <div className="relative mt-4">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchQueryChange(event.target.value)}
          placeholder="Search to-dos"
          disabled={isLoading}
          className="h-9 pl-8"
          aria-label="Search to-dos"
        />
      </div>
    </>
  );
}
