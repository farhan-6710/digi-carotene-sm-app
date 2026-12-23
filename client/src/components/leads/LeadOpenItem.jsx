import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TIMELINE_ICONS } from "@/constants/crm/leadTimeline";
import { cn } from "@/lib/utils";
import { formatIstDateTime, isPastDue } from "@/utils/crm/leadListFormatUtils";

// One open follow-up, meeting, task or call: what it is and when it is due. isNext: the one that comes first, larger
export function LeadOpenItem({ item, isNext, onDone }) {
  const Icon = TIMELINE_ICONS[item.kind];
  const isLate = isPastDue(item.at);

  return (
    <div className="flex items-start gap-3">
      <Icon className={cn("shrink-0 text-muted-foreground", isNext ? "mt-1 size-5" : "mt-0.5 size-4")} aria-hidden="true" />
      <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
        <p className={cn("font-semibold", isNext && "text-lg", isLate && "text-destructive")}>
          {isLate ? "Late · " : ""}
          {formatIstDateTime(item.at)}
        </p>
        <p>{item.title}</p>
        {item.detail ? <p className="text-xs whitespace-pre-wrap text-muted-foreground">{item.detail}</p> : null}
        {item.url ? (
          <a href={item.url} target="_blank" rel="noreferrer" className="text-xs text-primary underline">
            {item.url}
          </a>
        ) : null}
      </div>
      <Button type="button" size="sm" variant="outline" aria-label={`Done: ${item.title}`} onClick={onDone}>
        <Check aria-hidden="true" /> Done
      </Button>
    </div>
  );
}
