import { Loader2 } from "lucide-react";

import { StatCardContent } from "@/shared/components/StatCardContent";
import { StatCardShell } from "@/shared/components/StatCardShell";
import type { StatsCardsProps } from "@/shared/types/components";
import { TooltipProvider } from "@/shared/ui/tooltip";

export function StatsCards({ cards, isLoading = false }: StatsCardsProps) {
  if (isLoading && cards.length === 0) {
    return (
      <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex min-h-[140px] items-center justify-center rounded-2xl border border-border bg-card p-6 shadow-xs"
          >
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => (
          <StatCardShell
            key={card.id}
            href={card.href}
            glowBg={idx % 2 === 0 ? "primary" : "accent"}
          >
            <StatCardContent card={card} idx={idx} isLoading={isLoading} />
          </StatCardShell>
        ))}
      </div>
    </TooltipProvider>
  );
}
