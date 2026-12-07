
import { TeamPostingAreaChart } from "@/features/team-dashboard/components/TeamPostingAreaChart";
import { TeamPostingGrowthBadge } from "@/features/team-dashboard/components/TeamPostingGrowthBadge";
import { usePublishingComparisonChart } from "@/features/team-dashboard/hooks/usePublishingComparisonChart";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { MonthSelector } from "@/shared/components/MonthSelector";
import { formatGrowthLabel } from "@/features/team-dashboard/utils/publishingComparisonUtils";
import { type ChartConfig } from "@/shared/ui/chart";

export function TeamPostingChart() {
  const {
    primary,
    compare,
    setPrimary,
    setCompare,
    chart,
    isLoading,
    error,
  } = usePublishingComparisonChart();

  const primaryLabel = chart?.currentMonthLabel ?? "Primary month";
  const compareLabel = chart?.previousMonthLabel ?? "Compare month";
  const growthLabel = formatGrowthLabel(
    chart?.growthPercent ?? null,
    compareLabel,
  );
  const isUp = (chart?.growthPercent ?? 0) >= 0;

  const chartConfig = {
    currentMonth: {
      label: primaryLabel,
      color: "var(--primary)",
    },
    previousMonth: {
      label: compareLabel,
      color: "var(--accent)",
    },
  } satisfies ChartConfig;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight">
            Posts Publishing Comparison
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Posted posts by schedule day — pick any two months to compare.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MonthSelector
            year={primary.year}
            month={primary.month}
            onSelect={(date) =>
              setPrimary({
                year: date.getFullYear(),
                month: date.getMonth() + 1,
              })
            }
          />
          <span className="text-xs text-muted-foreground">vs</span>
          <MonthSelector
            year={compare.year}
            month={compare.month}
            onSelect={(date) =>
              setCompare({
                year: date.getFullYear(),
                month: date.getMonth() + 1,
              })
            }
          />
          {growthLabel ? <TeamPostingGrowthBadge label={growthLabel} isUp={isUp} /> : null}
        </div>
      </div>

      {error ? <ErrorBanner message={error} /> : null}

      <div className="h-[300px] w-full">
        {isLoading || !chart ? (
          <div className="flex h-full items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : (
          <TeamPostingAreaChart points={chart.points} config={chartConfig} />
        )}
      </div>
    </div>
  );
}
