import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { ChartCard } from "@/components/shared/ChartCard";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { CHART_AXIS, CHART_BAR_CORNERS } from "@/constants/shared/chartStyle";
import { POST_COLORS } from "@/utils/posts/postColor";

const chartConfig = {
  posted: { label: "Posted", color: POST_COLORS.posted },
  scheduled: { label: "Scheduled", color: POST_COLORS.scheduled },
  notPosted: { label: "In progress", color: POST_COLORS.editing },
};

// Every part has its own round corners, and a line in the colour of the card keeps it apart from the next one
const PART_OF_BAR = { radius: CHART_BAR_CORNERS, stroke: "var(--card)", strokeWidth: 1 };

// A card with stacked bars: the posts of each month by status
export function MonthlyTrendChart({ title, description, data }) {
  const isEmpty = data.every(
    (entry) => entry.posted + entry.scheduled + entry.notPosted === 0,
  );

  return (
    <ChartCard title={title} description={description} isEmpty={isEmpty}>
      <ChartContainer config={chartConfig} className="aspect-auto h-75 w-full">
        <BarChart accessibilityLayer data={data} maxBarSize={56} margin={{ left: -16, right: 8, top: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="month" {...CHART_AXIS} />
          <YAxis allowDecimals={false} {...CHART_AXIS} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend itemSorter={null} content={<ChartLegendContent />} />
          <Bar dataKey="posted" stackId="a" fill="var(--color-posted)" {...PART_OF_BAR} />
          <Bar dataKey="scheduled" stackId="a" fill="var(--color-scheduled)" {...PART_OF_BAR} />
          <Bar dataKey="notPosted" stackId="a" fill="var(--color-notPosted)" {...PART_OF_BAR} />
        </BarChart>
      </ChartContainer>
    </ChartCard>
  );
}
