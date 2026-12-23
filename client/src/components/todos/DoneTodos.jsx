import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The ticked to-dos under the open ones, closed until someone opens them. isFound: a search found only these
export function DoneTodos({ todos, renderTodo, searchQuery, isFound }) {
  const [isOpen, setIsOpen] = useState(false);
  const isShown = isOpen || isFound;

  return (
    <div className="border-t pt-1.5">
      <Button type="button" variant="ghost" size="sm" className="-ml-2 text-muted-foreground" aria-expanded={isShown} onClick={() => setIsOpen(!isOpen)}>
        <ChevronDown className={cn(!isShown && "-rotate-90")} aria-hidden="true" />
        Done · {todos.length}
      </Button>
      {isShown ? <PagedList rows={todos} renderRow={renderTodo} resetKey={searchQuery} /> : null}
    </div>
  );
}
