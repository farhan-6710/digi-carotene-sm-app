import { Area, AreaChart, CartesianGrid, Line, XAxis, YAxis } from "recharts";

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

const TICK = { fill: "var(--muted-foreground)" };
const LINE_GLOW = { filter: "drop-shadow(0 0 7px color-mix(in srgb, var(--chart-1) 50%, transparent))" };

// How many posts were out by each day: the first month as a filled area, the second as a dashed line
export function PostsOnTimeChart({ chart }) {
  const config = {
    primary: { label: chart.primaryLabel, color: "var(--chart-1)" },
    compare: { label: chart.compareLabel, color: "var(--attention)" },
  };

  return (
    <ChartContainer config={config} className="aspect-auto h-full w-full">
      <AreaChart accessibilityLayer data={chart.points} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
        <defs>
          <linearGradient id="posts-on-time" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.3} />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tick={TICK} />
        <YAxis allowDecimals={false} tickLine={false} axisLine={false} tickMargin={8} tick={TICK} />
        <ChartTooltip content={<ChartTooltipContent labelFormatter={(day) => `By day ${day}`} />} />
        <Area dataKey="primary" type="monotone" stroke="var(--color-primary)" strokeWidth={2} fill="url(#posts-on-time)" style={LINE_GLOW} />
        <Line
          dataKey="compare"
          type="monotone"
          stroke="var(--color-compare)"
          strokeWidth={2}
          strokeDasharray="4 4"
          dot={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
