import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useNavigate } from "react-router";

import { SearchResults } from "@/components/search/SearchResults";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SEARCH_SHORTCUT_KEY } from "@/constants/search/search";
import { useSearch } from "@/hooks/search/useSearch";

// The search in the header, also opened with Cmd or Ctrl + K. It finds pages, and with findsRecords everything else too
export function HeaderSearch({ pages, findsRecords = false }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { results, isLoading, error } = useSearch(text, pages, findsRecords);
  const label = findsRecords ? "Search tasks, clients, leads, pages" : "Search pages";

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key.toLowerCase() !== SEARCH_SHORTCUT_KEY || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setIsOpen((current) => !current);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const changeText = (next) => {
    setText(next);
    setActiveIndex(0);
  };
  const changeOpen = (next) => {
    setIsOpen(next);
    if (!next) changeText("");
  };
  const openResult = (result) => {
    changeOpen(false);
    void navigate(result.to);
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = activeIndex + (event.key === "ArrowDown" ? 1 : -1);
      setActiveIndex(Math.max(0, Math.min(results.length - 1, next)));
    }
    if (event.key === "Enter" && results[activeIndex]) openResult(results[activeIndex]);
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        aria-label={label}
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => changeOpen(true)}
        className="touch-area relative ml-auto w-10 px-0 font-normal text-muted-foreground md:ml-0 md:w-full md:min-w-0 md:max-w-sm md:shrink md:justify-start md:px-3"
      >
        <Search aria-hidden="true" />
        <span className="hidden min-w-0 flex-1 truncate text-left md:block">{label}</span>
        <kbd className="hidden rounded border px-1.5 text-xs lg:block">⌘K</kbd>
      </Button>

      <Dialog open={isOpen} onOpenChange={changeOpen}>
        <DialogContent showCloseButton={false} className="top-[10%] translate-y-0 gap-2 sm:max-w-xl md:top-[20%]">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">{label}</DialogDescription>
          <Input
            autoFocus
            role="combobox"
            autoComplete="off"
            aria-expanded="true"
            aria-controls="search-results"
            aria-activedescendant={results[activeIndex] ? `search-result-${activeIndex}` : undefined}
            aria-label="Search"
            placeholder={findsRecords ? "Type a name, a page or a task key like DC-142" : "Type the name of a page"}
            value={text}
            onChange={(event) => changeText(event.target.value)}
            onKeyDown={onKeyDown}
          />
          {error ? <p className="px-2 text-sm text-destructive">{error}</p> : null}
          <SearchResults
            results={results}
            activeIndex={activeIndex}
            isLoading={isLoading}
            onSelect={openResult}
            onHover={setActiveIndex}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
