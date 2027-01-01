import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "react-router";

import { Badge } from "@/components/reui/badge";
import { Frame, FrameHeader, FramePanel } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { STAT_CARD_CHOSEN_CLASS, STAT_CARD_CLICK_CLASS, STAT_CARD_COLORS } from "@/constants/shared/statCardMarks";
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

// The card itself: a header bar with the label, and a panel with the number on the left and the icon on the right
function StatCardFrame({ card }) {
  const Icon = card.icon;
  const color = STAT_CARD_COLORS[card.color ?? "primary"];
  return (
    <Frame className={TWO_ROWS}>
      <FrameHeader className="flex-row flex-wrap items-center gap-x-2 py-2 max-sm:px-3">
        <span className="min-w-0 leading-tight font-semibold wrap-anywhere sm:flex-1">{card.label}</span>
        {card.note ? <span className="text-xs text-muted-foreground">{card.note}</span> : null}
      </FrameHeader>
      <FramePanel
        className={cn("@container max-sm:px-3", card.color && "bg-radial-[7.5rem_circle_at_top_right] to-transparent", card.color && color.light)}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={cn("big-number tabular-nums wrap-anywhere max-sm:text-xl", card.color === "neutral" && "text-muted-foreground")}
            >
              {card.value}
            </span>
            {card.valueNote ? <span className="text-sm text-muted-foreground">{card.valueNote}</span> : null}
            {card.change ? <StatChange {...card.change} /> : null}
          </p>
          {/* A narrow card without a colour of its own leaves the icon out, so that a long amount fits */}
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-lg max-sm:size-9",
              color.icon,
              !card.color && "@max-[11rem]:hidden",
            )}
          >
            <Icon className="size-5.5 max-sm:size-5" aria-hidden="true" />
          </span>
        </div>
        {card.description ? (
          <p title={card.descriptionTooltip} className="mt-1 text-xs text-pretty text-muted-foreground">
            {card.description}
          </p>
        ) : null}
        {card.badges?.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {card.badges.map(({ text, color: badgeColor }) => (
              <li key={text} className="flex">
                <Badge variant={`${badgeColor}-light`} className="h-auto min-h-5.5 shrink whitespace-normal">
                  {text}
                </Badge>
              </li>
            ))}
          </ul>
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
