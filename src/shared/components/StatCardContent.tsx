import { ArrowUpRight } from "lucide-react";

import { StatCardTrend } from "@/shared/components/StatCardTrend";
import type { StatCardContentProps } from "@/shared/types/statsCards";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

/** Label and icon, big value, short description and optional trend. */
export function StatCardContent({ card, isLoading }: StatCardContentProps) {
  const Icon = card.icon;
  const tooltipText = card.descriptionTooltip ?? (card.description ? `${card.label}\n${card.description}` : null);

  const body = (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-muted-foreground">{card.label}</span>
        {card.href ? (
          <ArrowUpRight className="size-3.5 shrink-0 text-primary opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
        ) : (
          <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </div>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground tabular-nums">{isLoading ? "000" : card.value}</p>
      {card.description ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{card.description}</p> : null}
      {card.delta && card.deltaLabel && !isLoading ? (
        <StatCardTrend delta={card.delta} deltaLabel={card.deltaLabel} trend={card.trend} />
      ) : null}
    </div>
  );

  if (!tooltipText || isLoading) return body;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="w-full cursor-default text-left">{body}</div>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-xs whitespace-pre-line">
        {tooltipText}
      </TooltipContent>
    </Tooltip>
  );
}
