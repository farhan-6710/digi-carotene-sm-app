import { Circle } from "lucide-react";

import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCard } from "@/components/shared/StatCard";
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

// The headline numbers of a page, one card each, in one row on a wide screen.
// cards: { id, icon, label, value, change, description }. change: { text, isGood, direction }, direction is "up" or "down".
// They may also have: note, a quiet word on the right of the label, such as the period. valueNote: small words after the
// number, such as "of 7 posted". badges: { text, color }, what the number is made of. color: the colour of the card, a name
// of STAT_CARD_COLORS, as in badges. Without it the icon is teal.
// descriptionTooltip: explains the description. href: the page it opens. isActive: its filter is set.
// A number that did not load is "—", never 0
export function StatsCards({ cards, isLoading = false }) {
  const shown = isLoading && cards.length === 0 ? SKELETON_CARDS : cards;
  const grid = (
    <div
      className={cn(
        "grid grid-cols-2 gap-section",
        shown.length === 6 && "lg:grid-cols-3",
        shown.length > MAX_IN_ONE_ROW && shown.length !== 6 && "lg:grid-cols-4",
        shown.length <= MAX_IN_ONE_ROW && "lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none",
      )}
    >
      {shown.map((card) => (
        // While loading there is no link, because it would shimmer as one solid block
        <StatCard
          key={card.id}
          card={isLoading ? { ...card, value: "000", href: null, isActive: false } : card}
        />
      ))}
    </div>
  );

  return isLoading ? <LoadingSkeleton>{grid}</LoadingSkeleton> : grid;
}
