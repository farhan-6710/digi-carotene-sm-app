import { ChartCard } from "@/components/shared/ChartCard";
import { SalesKpiTile } from "@/components/crm/overview/SalesKpiTile";
import { SALES_KPI_GRID_CLASS } from "@/constants/crm/salesOverview";
import { SKELETON_SALES_CHARTS, SKELETON_SALES_KPIS, SKELETON_SALES_TABLES } from "@/constants/crm/skeletons";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";

const tiles = (labels) => labels.map((label) => <SalesKpiTile key={label} label={label} value="000" hint="Hint text" />);
const chart = (title, height) => (
  <ChartCard key={title} title={title}>
    <div className={`${height} rounded-lg`} />
  </ChartCard>
);

// The CRM overview while it loads
export function SalesDashboardSkeleton() {
  return (
    <LoadingSkeleton>
      <div className="space-y-5">
        <div className="h-11 rounded-xl border border-border" />
        <div className={SALES_KPI_GRID_CLASS}>{tiles(SKELETON_SALES_KPIS)}</div>
        <div className="grid gap-5 lg:grid-cols-2">{SKELETON_SALES_CHARTS.map((title) => chart(title, "h-64"))}</div>
        {SKELETON_SALES_TABLES.map((title) => chart(title, "h-48"))}
      </div>
    </LoadingSkeleton>
  );
}
