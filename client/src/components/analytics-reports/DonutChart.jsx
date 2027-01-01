import { Cell, Label, Pie, PieChart } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { CHART_BAR_CORNERS } from "@/constants/shared/chartStyle";

// A card with a ring chart and its legend
export function DonutChart({ title, description, data, centerLabel = "Total" }) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <ChartCard title={title} description={description} isEmpty={total === 0}>
      <div className="flex h-full flex-wrap items-center justify-center gap-x-10 gap-y-4">
        <Ring data={data} total={total} centerLabel={centerLabel} />
        <LegendDots data={data} />
      </div>
    </ChartCard>
  );
}

// The ring itself, one colour for each part
function Ring({ data, total, centerLabel }) {
  const config = Object.fromEntries(data.map((entry) => [entry.key, { label: entry.label, color: entry.color }]));

  return (
    <ChartContainer config={config} className="aspect-square h-52">
      <PieChart>
        <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius={64}
          outerRadius={92}
          cornerRadius={CHART_BAR_CORNERS}
          strokeWidth={2}
          paddingAngle={2}
        >
          {data.map((entry) => (
            <Cell key={entry.key} fill={entry.color} stroke="var(--card)" />
          ))}
          <Label content={({ viewBox }) => <CenterText viewBox={viewBox} total={total} label={centerLabel} />} />
        </Pie>
      </PieChart>
    </ChartContainer>
  );
}

// The total in the middle of the ring, with its label below it
function CenterText({ viewBox, total, label }) {
  if (!viewBox || !("cx" in viewBox)) return null;

  const { cx, cy = 0 } = viewBox;
  return (
    <text x={cx} y={cy} textAnchor="middle">
      <tspan x={cx} y={cy} className="fill-foreground big-number tabular-nums">
        {total}
      </tspan>
      <tspan x={cx} y={cy + 20} className="fill-muted-foreground text-xs">
        {label}
      </tspan>
    </text>
  );
}

// The colour, name and number of each part
function LegendDots({ data }) {
  return (
    <div className="flex flex-col gap-2">
      {data.map((entry) => (
        <div key={entry.key} className="flex items-center gap-2 text-xs">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-muted-foreground">{entry.label}</span>
          <span className="ml-auto pl-4 font-semibold text-foreground tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}
