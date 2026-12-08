import { Phantom } from "@/shared/components/Phantom";
import { cn } from "@/shared/lib/utils";
import type { ChartSkeletonProps } from "@/shared/types/components";

/** Chart cards while loading; two or more sit side by side on large screens. */
export function ChartSkeleton({ count = 1, chartClassName = "h-64" }: ChartSkeletonProps) {
  return (
    <Phantom>
      <div className={cn("grid gap-6", count > 1 && "lg:grid-cols-2")}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
            <h3 className="mb-4 text-sm font-semibold">Chart title here</h3>
            <div className={cn("rounded-lg", chartClassName)} />
          </div>
        ))}
      </div>
    </Phantom>
  );
}
