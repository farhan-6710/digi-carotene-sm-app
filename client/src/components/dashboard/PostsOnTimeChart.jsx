import { Area, AreaChart, CartesianGrid, Line, ReferenceDot, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { CHART_AXIS, CHART_LINE_WIDTH } from "@/constants/shared/chartStyle";

// How many posts were out by each day: the first month as a filled area, the second as a dashed line
export function PostsOnTimeChart({ chart }) {
  const config = {
    primary: { label: chart.primaryLabel, color: "var(--chart-1)" },
    compare: { label: chart.compareLabel, color: "var(--chart-2)" },
  };
  // The dot where the first month is now. On the first day of a month there is no line yet, only this dot
  const last = chart.points.findLast((point) => point.primary !== null);

  return (
    <ChartContainer config={config} className="aspect-auto h-65 w-full">
      <AreaChart accessibilityLayer data={chart.points} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
        <defs>
          <linearGradient id="posts-on-time" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.2} />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" {...CHART_AXIS} minTickGap={24} />
        <YAxis allowDecimals={false} {...CHART_AXIS} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(day) => `Posted by day ${day}`} />} />
        <Area
          dataKey="primary"
          type="monotone"
          stroke="var(--color-primary)"
          strokeWidth={CHART_LINE_WIDTH}
          fill="url(#posts-on-time)"
        />
        <Line
          dataKey="compare"
          type="monotone"
          stroke="var(--color-compare)"
          strokeWidth={CHART_LINE_WIDTH}
          strokeDasharray="4 4"
          dot={false}
        />
        {last ? (
          <ReferenceDot x={last.day} y={last.primary} r={4} fill="var(--color-primary)" stroke="var(--card)" strokeWidth={2} />
        ) : null}
      </AreaChart>
    </ChartContainer>
  );
}
