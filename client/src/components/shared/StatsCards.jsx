import { useId } from "react";
import { Circle } from "lucide-react";

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCard } from "@/components/shared/StatCard";
import { STAT_CARD_COLORS } from "@/constants/shared/statCardColors";
import { cn } from "@/lib/utils";

const SKELETON_CARDS = ["one", "two", "three", "four"].map((id) => ({
  id,
  icon: Circle,
  label: "Stat label",
  value: "000",
  description: "Short description",
}));

// More cards than this stand in rows of four, and six in two rows of three
const MAX_IN_ONE_ROW = 5;

// The headline numbers of a page, one card each, in one row on a wide screen. A card with `href` opens that page,
// and isActive marks the one whose filter is set.
// A number that did not load is "—", never 0
export function StatsCards({ cards, isLoading = false }) {
  const indicatorId = useId();
  const shown = isLoading && cards.length === 0 ? SKELETON_CARDS : cards;
  const grid = (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-4",
        shown.length === 6 && "lg:grid-cols-3",
        shown.length > MAX_IN_ONE_ROW && shown.length !== 6 && "lg:grid-cols-4",
        shown.length <= MAX_IN_ONE_ROW && "lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none",
      )}
    >
      {shown.map((card, index) => (
        // While loading there is no link, because it would shimmer as one solid block
        <StatCard
          key={card.id}
          card={isLoading ? { ...card, value: "000", href: null, isActive: false } : card}
          color={STAT_CARD_COLORS[index % STAT_CARD_COLORS.length]}
          indicatorId={indicatorId}
        />
      ))}
    </div>
  );

  return isLoading ? <LoadingSkeleton>{grid}</LoadingSkeleton> : grid;
}
