import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { cn } from "@/lib/utils";

const CARD_CLASS = "relative isolate block h-full raised-card p-3 sm:p-4";
// A soft light behind the content: teal from the left, orange from the right
const LIGHT_CLASS =
  "absolute inset-0 -z-10 rounded-[inherit] bg-linear-115 from-secondary from-0% via-card via-50% to-attention-soft to-100%";
const CELL_CLASS = "min-w-0 last:odd:col-span-2 lg:last:odd:col-span-1";
const LINK_CLASS =
  "outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transition-none";

// One headline number: the label and an icon, then the number with its explanation next to it.
// card.iconColor: "teal" or "orange", for the Dashboard. It also puts the soft light of both colours on the card.
// indicatorId: the same for all cards of a row, so the mark of the chosen card slides.
export function StatCard({ card, indicatorId }) {
  const Icon = card.icon;
  const content = (
    <>
      {card.iconColor ? <span aria-hidden="true" className={LIGHT_CLASS} /> : null}
      {card.isActive ? (
        <SlidingTabIndicator id={indicatorId} radius={16} className="-inset-px border border-brand bg-secondary" />
      ) : null}
      <span className="flex items-start justify-between gap-2">
        <span className="min-w-0 pt-1 text-sm leading-tight text-muted-foreground">{card.label}</span>
        <span
          data-shimmer-no-children
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg raised-icon text-primary-foreground",
            card.iconColor === "orange" ? "[--face:var(--accent)]" : "[--face:var(--primary)]",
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

  return (
    <FadeIn className={CELL_CLASS}>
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
