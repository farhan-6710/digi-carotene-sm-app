import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { ContentPostMetricCellProps } from "@/features/growth-and-analytics/types/components";
import { cn } from "@/shared/lib/utils";

export function ContentPostMetricCell({
  label,
  value,
  accent = false,
}: ContentPostMetricCellProps) {
  return (
    <div
      className={cn(
        "font-mono text-sm whitespace-nowrap max-sm:text-left sm:text-right",
        accent ? "text-primary" : "text-foreground",
      )}
    >
      <MobileLabel>{label}</MobileLabel>
      {value}
    </div>
  );
}
