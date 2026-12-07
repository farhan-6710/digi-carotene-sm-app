import { ArrowUpRight, Loader2 } from "lucide-react";

import { Sparkline } from "@/shared/components/Sparkline";
import { StatCardTrend } from "@/shared/components/StatCardTrend";
import { cn } from "@/shared/lib/utils";
import type { StatCardContentProps } from "@/shared/types/statsCards";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";

export function StatCardContent({ card, idx, isLoading }: StatCardContentProps) {
  const Icon = card.icon;
  const tooltipText =
    card.descriptionTooltip ??
    (card.description
      ? `${card.label}\n${card.description}`
      : null);

  const body = (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0 flex-1">
        <span className="block truncate text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {card.label}
        </span>
        <div className="mt-2 flex items-baseline gap-2">
          {isLoading ? (
            <div className="py-1.5">
              <Loader2 className="size-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <span className="text-3xl font-semibold tracking-tight text-foreground">
              {card.value}
            </span>
          )}
        </div>
        {card.description ? (
          <p className="mt-2 truncate text-xs text-muted-foreground">
            {card.description}
          </p>
        ) : null}
        {card.delta && card.deltaLabel && !isLoading ? (
          <StatCardTrend
            delta={card.delta}
            deltaLabel={card.deltaLabel}
            trend={card.trend}
          />
        ) : null}
      </div>
      <div className="flex h-16 shrink-0 flex-col items-end justify-between">
        <Icon
          className={cn(
            "size-5 text-muted-foreground transition-colors",
            idx % 2 === 0 ? "text-primary" : "text-accent",
          )}
        />
        {card.sparklineData ? (
          <Sparkline
            data={card.sparklineData}
            color={card.sparklineColor ?? "var(--primary)"}
          />
        ) : null}
      </div>
    </div>
  );

  return (
    <>
      {tooltipText && !isLoading ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="w-full cursor-default text-left">{body}</div>
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            className="max-w-xs whitespace-pre-line"
          >
            {tooltipText}
          </TooltipContent>
        </Tooltip>
      ) : (
        body
      )}
      {card.href ? (
        <div className="absolute right-4 bottom-4 opacity-0 transition-opacity group-hover:opacity-100">
          <ArrowUpRight className="size-4 text-primary" />
        </div>
      ) : null}
    </>
  );
}
