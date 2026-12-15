import { Search } from "lucide-react";
import { useEffect, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";

import { TaskSearchResults } from "@/features/tasks-management/components/TaskSearchResults";
import { TASK_SEARCH_SHORTCUT_KEY } from "@/features/tasks-management/constants/taskSearch";
import { useTaskSearch } from "@/features/tasks-management/hooks/useTaskSearch";
import type { TaskSearchResult } from "@/features/tasks-management/types/taskSearch";
import { Button } from "@/shared/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/shared/ui/dialog";
import { Input } from "@/shared/ui/input";

/** Header button and Cmd/Ctrl+K: finds tasks, people and projects from any team page. */
export function TaskSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { results, isLoading, error } = useTaskSearch(query);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== TASK_SEARCH_SHORTCUT_KEY || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setOpen((current) => !current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const change = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  const choose = (result: TaskSearchResult) => {
    change(false);
    void navigate(result.to);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const last = results.length - 1;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(0, Math.min(last, index + (event.key === "ArrowDown" ? 1 : -1))));
    }
    if (event.key === "Enter" && results[activeIndex]) choose(results[activeIndex]);
  };

  return (
    <>
      <Button type="button" variant="outline" size="icon" aria-label="Search tasks (Ctrl or Cmd + K)" title="Search tasks (Ctrl or Cmd + K)" onClick={() => change(true)}>
        <Search className="size-4" aria-hidden="true" />
      </Button>
      <Dialog open={open} onOpenChange={change}>
        <DialogContent showCloseButton={false} className="top-[20%] translate-y-0 gap-2 sm:max-w-xl">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Find tasks, people and projects.</DialogDescription>
          <Input
            autoFocus
            value={query}
            placeholder="Search tasks, people, projects… or type a key like DC-142"
            aria-label="Search"
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onKeyDown}
          />
          {error ? <p className="px-2 text-sm text-destructive">{error}</p> : null}
          <TaskSearchResults results={results} activeIndex={activeIndex} isLoading={isLoading} query={query.trim()} onSelect={choose} onHover={setActiveIndex} />
        </DialogContent>
      </Dialog>
    </>
  );
}
