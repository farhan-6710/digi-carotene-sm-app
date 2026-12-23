import { Link } from "react-router";

import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

const CARD_CLASS =
  "relative isolate block min-w-0 rounded-xl border bg-card p-3 sm:p-4 last:odd:col-span-2 lg:last:odd:col-span-1";
const LINK_CLASS =
  "outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transition-none";

const ICON_COLORS = {
  primary: "bg-primary text-primary-foreground",
  accent: "bg-attention text-attention-foreground",
};

// One headline number: the label and an icon, then the number with its explanation next to it.
// iconColor: "primary" or "accent" fills the box of the icon, without it the box is quiet.
// indicatorId: the same for all cards of a row, so the mark of the chosen card slides
export function StatCard({ card, indicatorId }) {
  const Icon = card.icon;
  const content = (
    <>
      {card.isActive ? (
        <SlidingTabIndicator id={indicatorId} radius={16} className="-inset-px border border-brand bg-secondary" />
      ) : null}
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 pt-1 text-sm leading-tight text-muted-foreground">{card.label}</span>
        <span
          data-shimmer-no-children
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg",
            ICON_COLORS[card.iconColor] ?? "border bg-background",
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </span>
      <span className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="shrink-0 big-number tabular-nums">{card.value}</span>
        {card.description ? (
          <span title={card.descriptionTooltip} className="min-w-0 flex-1 basis-24 text-xs text-pretty text-muted-foreground">
            {card.description}
          </span>
        ) : null}
      </span>
    </>
  );

  if (!card.href) return <div className={CARD_CLASS}>{content}</div>;
  return (
    <Link to={card.href} aria-current={card.isActive ? "true" : undefined} className={cn(CARD_CLASS, LINK_CLASS)}>
      {content}
    </Link>
  );
}
