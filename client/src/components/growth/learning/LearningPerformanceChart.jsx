import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import { renderLearningChartReferences } from "@/components/growth/learning/learningChartReferences";
import { KPI_EXPLANATIONS } from "@/constants/growth/learning/kpiExplanations";
import { learningChartConfig } from "@/constants/growth/learning/learning";
import { kpiLabel } from "@/utils/growth/learning/defaultCampaignKpis";
import { buildLearningChartModel, formatChartValue } from "@/utils/growth/learning/learningChartModel";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

// The chosen KPI per day, with the benchmark as a line or a band
export function LearningPerformanceChart({
  points,
  chartKpi,
  benchmark,
  fallbackValues = null,
}) {
  const {
    data,
    plottedCount,
    freqRange,
    benchmarkValue,
    windows,
    showDots,
    yDomain,
    description,
    usingDefault,
  } = useMemo(
    () => buildLearningChartModel({ points, chartKpi, benchmark, fallbackValues }),
    [points, chartKpi, benchmark, fallbackValues],
  );

  return (
    <ChartCard
      title={`${kpiLabel(chartKpi)} per day`}
      description={[KPI_EXPLANATIONS[chartKpi], description].filter(Boolean).join(" ")}
      contentOf={chartKpi}
      isEmpty={plottedCount === 0}
      emptyMessage={
        data.length === 0
          ? "No numbers in these days."
          : "This number is not known for these days. Often nothing was spent, or there were no results."
      }
    >
      <ChartContainer config={learningChartConfig} className="aspect-auto h-60 w-full">
        <LineChart data={data} margin={{ left: -8, right: 12, top: 8, bottom: 0 }}>
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            className="stroke-border/50"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={16}
            className="text-muted-foreground font-medium"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={52}
            domain={yDomain}
            tickFormatter={(value) => formatChartValue(chartKpi, Number(value))}
            className="text-muted-foreground font-medium"
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload;
                  return row?.label ?? "";
                }}
                formatter={(value) =>
                  formatChartValue(chartKpi, Number(value))
                }
              />
            }
          />
          {renderLearningChartReferences({ windows, freqRange, benchmarkValue, usingDefault })}
          <Line
            type="monotone"
            dataKey="value"
            name="Actual"
            stroke="var(--color-value)"
            strokeWidth={2}
            connectNulls
            dot={showDots ? { r: 3, strokeWidth: 0, fill: "var(--color-value)" } : false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ChartContainer>
    </ChartCard>
  );
}
