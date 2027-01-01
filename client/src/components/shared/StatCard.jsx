import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "react-router";

import { Frame, FrameHeader, FramePanel } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { STAT_CARD_CHOSEN_CLASS, STAT_CARD_CLICK_CLASS } from "@/constants/shared/statCardMarks";
import { cn } from "@/lib/utils";

// A card takes two rows of the grid, one for its header and one for its panel. So the panels of a row start at the same
// height, also when one label needs two lines
const TWO_ROWS = "row-span-2 grid min-w-0 grid-rows-subgrid gap-0";

// What changed, beside the number: green when it is good, red when it is not. direction adds an arrow
function StatChange({ text, isGood, direction }) {
  const Arrow = direction === "up" ? ArrowUp : ArrowDown;
  return (
    <span className={cn("font-semibold whitespace-nowrap", isGood ? "text-success" : "text-destructive")}>
      {direction ? (
        <>
          <Arrow className="mr-0.5 inline size-3.5 align-[-2px]" aria-hidden="true" />
          <span className="sr-only">{direction === "up" ? "Up" : "Down"} </span>
        </>
      ) : null}
      {text}
    </span>
  );
}

// The card itself: a header bar with the label, and a panel with the number
function StatCardFrame({ card }) {
  const Icon = card.icon;
  return (
    <Frame className={TWO_ROWS}>
      <FrameHeader className="flex-row flex-wrap items-center gap-x-2 py-2 max-sm:px-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary max-sm:hidden">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 leading-tight font-semibold wrap-anywhere sm:flex-1">{card.label}</span>
        {card.note ? <span className="text-xs text-muted-foreground">{card.note}</span> : null}
      </FrameHeader>
      <FramePanel className="flex flex-col max-sm:px-3">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="big-number tabular-nums wrap-anywhere max-sm:text-xl">{card.value}</span>
          {card.valueNote ? <span className="text-sm text-muted-foreground">{card.valueNote}</span> : null}
          {card.change ? <StatChange {...card.change} /> : null}
        </p>
        {card.description ? (
          <p title={card.descriptionTooltip} className="mt-1 text-xs text-pretty text-muted-foreground">
            {card.description}
          </p>
        ) : null}
        {card.picture ? (
          // Every picture has the same height, so the row is calm. A narrow card needs more lines for the words
          <div className="@container mt-auto pt-3">
            <div className="flex h-24 flex-col justify-end @max-[11rem]:h-36">{card.picture}</div>
          </div>
        ) : null}
      </FramePanel>
    </Frame>
  );
}

// One headline number. What `card` holds: see StatsCards. With `href` the whole card is a link
export function StatCard({ card }) {
  return (
    <FadeIn className={cn(TWO_ROWS, "last:odd:col-span-2 lg:last:odd:col-span-1")}>
      {card.href ? (
        <Link
          to={card.href}
          aria-current={card.isActive ? "true" : undefined}
          className={cn(TWO_ROWS, STAT_CARD_CLICK_CLASS, card.isActive && STAT_CARD_CHOSEN_CLASS)}
        >
          <StatCardFrame card={card} />
        </Link>
      ) : (
        <StatCardFrame card={card} />
      )}
    </FadeIn>
  );
}
