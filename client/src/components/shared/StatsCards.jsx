import { useId } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "react-router";

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

const SKELETON_CARDS = ["one", "two", "three", "four"].map((id) => ({
  id,
  label: "Stat label",
  value: "000",
  description: "Short description",
}));

const CELL_CLASS = "relative block min-w-0 bg-card px-4 py-4 sm:px-5 last:odd:col-span-2 lg:last:odd:col-span-1";

// One headline number. The change under it is green, or red when `trend` is "negative"
function StatContent({ card }) {
  const isNegative = card.trend ? card.trend === "negative" : card.delta?.includes("-");
  const TrendIcon = isNegative ? ArrowDown : ArrowUp;

  return (
    <>
      <span className="block text-xs text-muted-foreground">{card.label}</span>
      <span className="mt-2 block big-number">{card.value}</span>
      {card.description ? (
        <span title={card.descriptionTooltip} className="mt-2 block text-xs text-muted-foreground">
          {card.description}
        </span>
      ) : null}
      {card.delta && card.deltaLabel ? (
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span
            className={`inline-flex items-center gap-1 font-semibold ${isNegative ? "text-destructive" : "text-status-done"}`}
          >
            <TrendIcon className="size-3.5" aria-hidden="true" />
            {card.delta}
          </span>
          {card.deltaLabel}
        </span>
      ) : null}
    </>
  );
}

// The headline numbers of a page, side by side in one card. A card with `href` opens that page,
// and isActive marks the one whose filter is set.
// A number that did not load is "—", never 0
export function StatsCards({ cards, isLoading = false }) {
  const indicatorId = useId();
  const shown = isLoading && cards.length === 0 ? SKELETON_CARDS : cards;
  const grid = (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none">
      {shown.map((card) =>
        // While loading there is no link, because it would shimmer as one solid block
        card.href && !isLoading ? (
          <Link
            key={card.id}
            to={card.href}
            aria-current={card.isActive ? "true" : undefined}
            className={cn(CELL_CLASS, "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset", card.isActive ? "bg-secondary" : "hover:bg-muted")}
          >
            {card.isActive ? (
              <SlidingTabIndicator id={indicatorId} radius={0} className="top-auto z-10 h-0.5 bg-brand" />
            ) : null}
            <StatContent card={card} />
          </Link>
        ) : (
          <div key={card.id} className={CELL_CLASS}>
            <StatContent card={isLoading ? { ...card, value: "000", delta: null } : card} />
          </div>
        ),
      )}
    </div>
  );

  return isLoading ? <LoadingSkeleton>{grid}</LoadingSkeleton> : grid;
}
