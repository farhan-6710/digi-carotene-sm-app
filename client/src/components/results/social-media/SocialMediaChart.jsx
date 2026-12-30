import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatCompact } from "@/utils/results/shared/formatters";
import { buildChartPoints } from "@/utils/results/social-media/chartPoints";

// One number for each day or week of the period. The person chooses which number.
// numbers: the choices, { value, label }. lastDay: the last day with numbers
export function SocialMediaChart({ rows, numbers, range, lastDay }) {
  const [name, setName] = useState(numbers[0].value);
  const { label } = numbers.find((number) => number.value === name);
  const { points, isWeekly } = useMemo(
    () => buildChartPoints(rows, name, range, lastDay),
    [rows, name, range, lastDay],
  );
  const isPostNumber = name !== "newFollowers" && numbers.some((number) => number.value === "reach");

  return (
    <ChartCard
      title={`${label} per ${isWeekly ? "week" : "day"}`}
      description={isPostNumber ? "Counted on the day a post went online." : null}
      contentOf={name}
      isEmpty={points.length === 0}
      emptyMessage={
        name === "newFollowers"
          ? "No new followers are known for these days. Choose another number."
          : "No posts in this period. Choose another period."
      }
      action={<FilterSelect label="Metric" value={name} options={numbers} onChange={setName} />}
    >
      <ChartContainer
        config={{ value: { label, color: "var(--chart-1)" } }}
        className="aspect-auto h-56 w-full sm:h-72"
      >
        <BarChart accessibilityLayer data={points} margin={{ left: -12, right: 4, top: 8 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-border/50" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={4}
            allowDecimals={false}
            tickFormatter={(value) => formatCompact(value)}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={<ChartTooltipContent labelFormatter={(day) => (isWeekly ? `Week of ${day}` : day)} />}
          />
          <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}
