import { useId } from "react";
import { Area, AreaChart, ReferenceDot } from "recharts";

import { ChartContainer } from "@/components/ui/chart";
import { CHART_LINE_WIDTH } from "@/constants/shared/chartStyle";

const CONFIG = { value: { color: "var(--chart-1)" } };

// The picture of a number card that changes over time: a small line without axes, with a dot on the last day.
// label: what the line shows, in words below it, such as "16 in 30 days". points: { label, value }, the oldest first
export function StatCardTrend({ label, points }) {
  const fillId = useId();
  const last = points.at(-1);

  return (
    <>
      <ChartContainer aria-hidden="true" config={CONFIG} className="aspect-auto min-h-0 w-full flex-1">
        <AreaChart accessibilityLayer={false} data={points} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-value)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--color-value)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            strokeWidth={CHART_LINE_WIDTH}
            fill={`url(#${fillId})`}
            isAnimationActive={false}
          />
          {last ? (
            <ReferenceDot x={points.length - 1} y={last.value} r={3.5} fill="var(--color-value)" stroke="var(--card)" strokeWidth={2} />
          ) : null}
        </AreaChart>
      </ChartContainer>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </>
  );
}
