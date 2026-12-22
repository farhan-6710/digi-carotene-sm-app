import { MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import { cn } from "@/shared/lib/utils";

export function ContentPostMetricCell({
  label,
  value,
  accent = false,
}) {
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
