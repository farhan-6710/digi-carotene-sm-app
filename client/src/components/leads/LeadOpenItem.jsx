import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TIMELINE_ICONS } from "@/constants/crm/leadTimeline";
import { cn } from "@/lib/utils";
import { formatIstDateTime, isPastDue } from "@/utils/crm/leadListFormatUtils";

// One open follow-up, meeting, task or call: what it is and when it is due. isNext: the one that comes first, larger.
// On a phone the text goes on below the Done button, which is there only with onDone
export function LeadOpenItem({ item, isNext, onDone }) {
  const Icon = TIMELINE_ICONS[item.kind];
  const isLate = isPastDue(item.at);

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 sm:flex sm:items-start sm:gap-3">
      <Icon className={cn("shrink-0 text-muted-foreground", isNext ? "size-5 sm:mt-1" : "size-4 sm:mt-0.5")} aria-hidden="true" />
      <div className="contents flex-1 [overflow-wrap:anywhere] max-sm:*:col-start-2 max-sm:*:not-first:col-end-4 sm:block sm:min-w-0">
        <p className={cn("font-semibold", isNext && "text-lg", isLate && "text-destructive")}>
          {isLate ? "Late · " : ""}
          <span className="whitespace-nowrap">{formatIstDateTime(item.at)}</span>
        </p>
        <p>{item.title}</p>
        {item.detail ? <p className="text-xs whitespace-pre-wrap text-muted-foreground">{item.detail}</p> : null}
        {item.url ? (
          <a href={item.url} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
            {item.url}
          </a>
        ) : null}
      </div>
      {onDone ? (
        <Button type="button" size="sm" variant="outline" className="max-sm:col-start-3 max-sm:row-start-1" aria-label={`Done: ${item.title}`} onClick={onDone}>
          <Check aria-hidden="true" /> Done
        </Button>
      ) : null}
    </div>
  );
}
