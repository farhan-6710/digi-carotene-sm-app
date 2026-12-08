import { ChartNoAxesColumn } from "lucide-react";

import { Phantom } from "@/shared/components/Phantom";
import { StatCardContent } from "@/shared/components/StatCardContent";
import { StatCardShell } from "@/shared/components/StatCardShell";
import type { StatsCardsProps } from "@/shared/types/components";
import { TooltipProvider } from "@/shared/ui/tooltip";

const SKELETON_CARDS: StatsCardsProps["cards"] = [1, 2, 3, 4].map((id) => ({
  id: `skeleton-${id}`,
  label: "Stat label",
  value: "000",
  description: "Short description",
  icon: ChartNoAxesColumn,
}));

export function StatsCards({ cards, isLoading = false }: StatsCardsProps) {
  const shown = isLoading && cards.length === 0 ? SKELETON_CARDS : cards;
  const grid = (
    <TooltipProvider>
      <div className="grid w-full min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((card, idx) => (
          <StatCardShell
            key={card.id}
            // A link would shimmer as one solid block.
            href={isLoading ? undefined : card.href}
            glowBg={idx % 2 === 0 ? "primary" : "accent"}
          >
            <StatCardContent card={card} idx={idx} isLoading={isLoading} />
          </StatCardShell>
        ))}
      </div>
    </TooltipProvider>
  );

  return isLoading ? <Phantom>{grid}</Phantom> : grid;
}
