import { ChartNoAxesColumn } from "lucide-react";

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCardContent } from "@/components/shared/StatCardContent";
import { StatCard } from "@/components/shared/StatCard";
import { TooltipProvider } from "@/components/ui/tooltip";

const SKELETON_CARDS = [1, 2, 3, 4].map((id) => ({
  id: `skeleton-${id}`,
  label: "Stat label",
  value: "000",
  description: "Short description",
  icon: ChartNoAxesColumn,
}));

/** Headline numbers: one bordered card split into equal cells by hairlines (same look as the CRM strips). */
export function StatsCards({ cards, isLoading = false }) {
  const shown = isLoading && cards.length === 0 ? SKELETON_CARDS : cards;
  const grid = (
    <TooltipProvider>
      <div className="grid w-full min-w-0 grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border shadow-xs sm:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
        {shown.map((card) => (
          // A link would shimmer as one solid block.
          <StatCard key={card.id} href={isLoading ? undefined : card.href}>
            <StatCardContent card={card} isLoading={isLoading} />
          </StatCard>
        ))}
      </div>
    </TooltipProvider>
  );

  return isLoading ? <LoadingSkeleton>{grid}</LoadingSkeleton> : grid;
}
