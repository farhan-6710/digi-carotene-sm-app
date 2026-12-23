import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// The heading, Add button and search box above the to-dos
export function TodoListHeader({ hideHeading, canAdd, onAdd, searchQuery, onSearchQueryChange, isSearchDisabled }) {
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        {hideHeading ? null : (
          <div className="min-w-0">
            <div className="text-sm font-semibold text-foreground">My To-dos</div>
            <p className="mt-1 text-xs text-muted-foreground">Personal tasks. Delete after you mark them completed.</p>
          </div>
        )}
        <Button type="button" size="sm" className="ml-auto shrink-0 rounded-full" disabled={!canAdd} onClick={onAdd}>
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
          disabled={isSearchDisabled}
          className="h-9 pl-8"
          aria-label="Search to-dos"
        />
      </div>
    </>
  );
}
