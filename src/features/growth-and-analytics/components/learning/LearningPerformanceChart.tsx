import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import { GrowthChartCard } from "@/features/growth-and-analytics/components/charts/GrowthChartCard";
import { renderLearningChartReferences } from "@/features/growth-and-analytics/components/learning/learningChartReferences";
import { learningChartConfig } from "@/features/growth-and-analytics/constants/learning/learningChart";
import type { LearningPerformanceChartProps } from "@/features/growth-and-analytics/types/learningComponents";
import { kpiLabel } from "@/features/growth-and-analytics/utils/learning/defaultCampaignKpis";
import {
  buildLearningChartModel,
  formatChartValue,
} from "@/features/growth-and-analytics/utils/learning/learningChartModel";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/shared/ui/chart";

export function LearningPerformanceChart({
  points,
  chartKpi,
  benchmark,
  fallbackValues = null,
}: LearningPerformanceChartProps) {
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
    <GrowthChartCard
      title={`${kpiLabel(chartKpi)} vs benchmark`}
      description={description}
      isEmpty={plottedCount === 0}
      emptyMessage={
        data.length === 0
          ? "No daily metrics in this range yet."
          : "No values for this KPI on these days (often means zero spend or results)."
      }
    >
      <ChartContainer config={learningChartConfig} className="aspect-auto h-[280px] w-full">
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
                  const row = payload?.[0]?.payload as
                    | { date?: string }
                    | undefined;
                  return row?.date ?? "";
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
    </GrowthChartCard>
  );
}
