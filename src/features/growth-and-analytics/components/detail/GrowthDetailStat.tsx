import type { GrowthDetailStatProps } from "@/features/growth-and-analytics/types/detailComponents";
import { cn } from "@/shared/lib/utils";

/** One label / big value cell in a detail card's stat strip. Layout classes come from the card. */
export function GrowthDetailStat({ label, value, valueClassName, className }: GrowthDetailStatProps) {
  return (
    <div className={className}>
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p
        className={cn(
          "mt-1 text-2xl font-semibold tracking-tight tabular-nums",
          valueClassName,
        )}
      >
        {value}
      </p>
    </div>
  );
}
