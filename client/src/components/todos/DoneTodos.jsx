import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The ticked to-dos (children) under the open ones, closed until someone opens them. isFound: a search found only these
export function DoneTodos({ count, isFound, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const isShown = isOpen || isFound;

  return (
    <div className="border-t pt-1.5">
      <Button type="button" variant="ghost" size="sm" className="-ml-2 text-muted-foreground" aria-expanded={isShown} onClick={() => setIsOpen(!isOpen)}>
        <ChevronDown className={cn(!isShown && "-rotate-90")} aria-hidden="true" />
        Done · {count}
      </Button>
      {isShown ? <ul className="divide-y">{children}</ul> : null}
    </div>
  );
}
