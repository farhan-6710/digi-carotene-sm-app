import { useMemo } from "react";
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useChartContainerWidth } from "@/hooks/results/shared/useChartContainerWidth";
import {
  buildSpendTrend,
  getSpendTrendMaxAxisTicks,
  pickChartAxisTicks,
} from "@/utils/results/campaigns/campaignSpendTrend";
import { formatCompactCurrency } from "@/utils/results/shared/formatters";

const CHART_CONFIG = {
  spend: { label: "Spend (left)", color: "var(--chart-1)" },
  conversions: { label: "Conversions (right)", color: "var(--chart-2)" },
};
const AXIS_PROPS = { tickLine: false, axisLine: false, tickMargin: 8, className: "text-muted-foreground font-medium" };
// The colour below the spend line, which fades out towards the bottom
const SPEND_FILL = (
  <defs>
    <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="5%" stopColor="var(--color-spend)" stopOpacity={0.3} />
      <stop offset="95%" stopColor="var(--color-spend)" stopOpacity={0} />
    </linearGradient>
  </defs>
);

// What was spent and the conversions it brought, per day, or per month for a long period.
// days: the stored days, of one or of many campaigns
export function SpendChart({ days, currencyCode }) {
  const { ref, width } = useChartContainerWidth();
  const { points, granularity } = useMemo(() => buildSpendTrend(days), [days]);
  const dates = pickChartAxisTicks(
    points.map((point) => point.label),
    getSpendTrendMaxAxisTicks(width),
  );

  return (
    <ChartCard
      title={`Spend and conversions per ${granularity}`}
      isEmpty={points.length === 0}
      emptyMessage="Nothing ran in this period."
    >
      <div ref={ref} className="w-full">
        <ChartContainer config={CHART_CONFIG} className="aspect-auto h-60 w-full">
          <ComposedChart data={points} margin={{ left: -4, right: -12, top: 8 }}>
            {SPEND_FILL}
            <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/50" />
            <XAxis dataKey="label" ticks={dates} interval={0} minTickGap={8} {...AXIS_PROPS} />
            <YAxis yAxisId="spend" tickFormatter={(value) => formatCompactCurrency(value, currencyCode)} {...AXIS_PROPS} />
            <YAxis yAxisId="conversions" orientation="right" allowDecimals={false} {...AXIS_PROPS} />
            <ChartTooltip shared content={<ChartTooltipContent />} />
            <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
            <Area
              yAxisId="spend"
              type="monotone"
              dataKey="spend"
              stroke="var(--color-spend)"
              strokeWidth={2}
              fill="url(#spendFill)"
            />
            <Line
              yAxisId="conversions"
              type="monotone"
              dataKey="conversions"
              stroke="var(--color-conversions)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </ComposedChart>
        </ChartContainer>
      </div>
    </ChartCard>
  );
}
