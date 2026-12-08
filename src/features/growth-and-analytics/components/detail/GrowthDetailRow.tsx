import type { GrowthDetailRowProps } from "@/features/growth-and-analytics/types/detailComponents";

/** One LABEL — value row in a detail card's detail list. */
export function GrowthDetailRow({ label, value, valueClassName = "text-sm text-foreground" }: GrowthDetailRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 sm:px-5">
      <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <span className={valueClassName}>{value}</span>
    </div>
  );
}
