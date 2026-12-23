import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

const CARD_CLASS =
  "relative isolate block h-full raised-card p-3 sm:p-4";
const CELL_CLASS = "min-w-0 last:odd:col-span-2 lg:last:odd:col-span-1";
const LINK_CLASS =
  "outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transition-none";

// One headline number: the label and an icon, then the number with its explanation next to it.
// indicatorId: the same for all cards of a row, so the mark of the chosen card slides. isStill: shows it at once
export function StatCard({ card, indicatorId, isStill }) {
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
          className="flex size-9 shrink-0 items-center justify-center rounded-lg raised-icon [--face:var(--primary)] text-primary-foreground"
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

  return (
    <FadeIn isStill={isStill} className={CELL_CLASS}>
      {card.href ? (
        <Link to={card.href} aria-current={card.isActive ? "true" : undefined} className={cn(CARD_CLASS, LINK_CLASS)}>
          {content}
        </Link>
      ) : (
        <div className={CARD_CLASS}>{content}</div>
      )}
    </FadeIn>
  );
}
