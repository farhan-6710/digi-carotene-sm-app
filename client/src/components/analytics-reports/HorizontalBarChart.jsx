import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { CHART_AXIS, CHART_BAR_CORNERS } from "@/constants/shared/chartStyle";

// A card with one bar per name and its number at the end, such as the clients with the most posts
export function HorizontalBarChart({
  title,
  description,
  data,
  emptyMessage,
  valueLabel = "Posts",
  action,
}) {
  const chartHeight = Math.max(data.length * 36, 160);
  const chartConfig = { value: { label: valueLabel, color: "var(--chart-1)" } };

  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      isEmpty={data.length === 0}
      emptyMessage={emptyMessage}
    >
      <ChartContainer
        config={chartConfig}
        className="aspect-auto w-full"
        style={{ height: chartHeight }}
      >
        <BarChart
          accessibilityLayer
          data={data}
          layout="vertical"
          margin={{ left: 8, right: 40, top: 4, bottom: 4 }}
        >
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="label" width={120} {...CHART_AXIS} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar dataKey="value" fill="var(--color-value)" radius={CHART_BAR_CORNERS} barSize={20}>
            <LabelList dataKey="value" position="right" className="fill-foreground font-semibold" />
          </Bar>
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}
