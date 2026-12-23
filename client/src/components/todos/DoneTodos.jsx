import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";
import { OPEN_CLOSE_MOTION } from "@/constants/todos/todoMotion";
import { cn } from "@/lib/utils";

// The ticked to-dos under the open ones, closed until someone opens them. isFound: a search found only these
export function DoneTodos({ todos, renderTodo, searchQuery, pageSize, isFound }) {
  const [isOpen, setIsOpen] = useState(false);
  const isShown = isOpen || isFound;

  return (
    <div className="border-t px-4 py-2 sm:px-5">
      <Button type="button" variant="ghost" size="sm" className="-ml-2 text-muted-foreground" aria-expanded={isShown} onClick={() => setIsOpen(!isOpen)}>
        <ChevronDown className={cn("transition-transform duration-200", !isShown && "-rotate-90")} aria-hidden="true" />
        Done · {todos.length}
      </Button>
      <AnimatePresence initial={false}>
        {isShown ? (
          <m.div key="done" className="-mx-4 overflow-hidden sm:-mx-5" {...OPEN_CLOSE_MOTION}>
            <PagedList rows={todos} renderRow={renderTodo} resetKey={searchQuery} pageSize={pageSize} />
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
