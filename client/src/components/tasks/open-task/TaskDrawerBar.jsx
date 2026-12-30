import { ChevronDown, ChevronUp, Maximize2 } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { buildTaskDetailPath } from "@/constants/routes/tasksRoutes";

// The top line of the task drawer: the task before and after this one in the list, and the full page
export function TaskDrawerBar({ openKey, keys, onOpen }) {
  const place = keys.indexOf(openKey);
  const previousKey = keys[place - 1];
  const nextKey = keys[place + 1];

  return (
    <div className="flex min-h-14 shrink-0 items-center gap-1 border-b py-2 pr-14 pl-3 sm:pl-4">
      {place >= 0 ? (
        <>
          <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" title="Previous task (K)" aria-label="Previous task" disabled={!previousKey} onClick={() => onOpen(previousKey)}>
            <ChevronUp aria-hidden="true" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" title="Next task (J)" aria-label="Next task" disabled={!nextKey} onClick={() => onOpen(nextKey)}>
            <ChevronDown aria-hidden="true" />
          </Button>
          <span className="ml-1 text-xs text-muted-foreground tabular-nums">{place + 1} of {keys.length}</span>
        </>
      ) : null}
      <Button asChild variant="ghost" size="sm" className="ml-auto">
        <Link to={buildTaskDetailPath(openKey)}>
          <Maximize2 aria-hidden="true" /> Full page
        </Link>
      </Button>
    </div>
  );
}
