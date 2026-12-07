import type { GrowthDetailRowProps } from "@/features/growth-and-analytics/types/detailComponents";

/** One LABEL — value row in a detail card's detail list. */
export function GrowthDetailRow({ label, value, valueClassName = "text-sm text-foreground" }: GrowthDetailRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-3">
      <span className="text-xs font-semibold tracking-wider text-muted-foreground">
        {label.toUpperCase()}
      </span>
      <span className={valueClassName}>{value}</span>
    </div>
  );
}
