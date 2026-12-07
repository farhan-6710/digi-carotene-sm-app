import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import type { TeamPostingAreaChartProps } from "@/features/team-dashboard/types/components";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/shared/ui/chart";

/** Two overlaid areas: primary month (solid) and compare month (lighter). */
export function TeamPostingAreaChart({ points, config }: TeamPostingAreaChartProps) {
  return (
      <ChartContainer
        config={config}
        className="aspect-auto h-full w-full"
      >
        <AreaChart
          accessibilityLayer
          data={points}
          margin={{
            top: 5,
            right: 10,
            left: -20,
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="postsPublishingCurrent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-currentMonth)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--color-currentMonth)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="postsPublishingPrevious" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-previousMonth)" stopOpacity={0.22} />
              <stop offset="95%" stopColor="var(--color-previousMonth)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            className="stroke-border/50"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="font-medium text-muted-foreground"
          />
          <YAxis
            allowDecimals={false}
            domain={[0, "auto"]}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="font-medium text-muted-foreground"
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
            content={<ChartTooltipContent />}
          />
          <Area
            dataKey="previousMonth"
            type="monotone"
            stroke="var(--color-previousMonth)"
            strokeWidth={2}
            fill="url(#postsPublishingPrevious)"
            fillOpacity={1}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
          <Area
            dataKey="currentMonth"
            type="monotone"
            stroke="var(--color-currentMonth)"
            strokeWidth={2.5}
            fill="url(#postsPublishingCurrent)"
            fillOpacity={1}
            activeDot={{ r: 5, strokeWidth: 0 }}
          />
          <ChartLegend content={<ChartLegendContent />} />
        </AreaChart>
      </ChartContainer>
  );
}
