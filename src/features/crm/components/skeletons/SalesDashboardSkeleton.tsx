import { ChartCard } from "@/features/analytics/components/ChartCard";
import { SalesKpiTile } from "@/features/crm/components/overview/SalesKpiTile";
import { SALES_KPI_STRIP_CLASS } from "@/features/crm/constants/salesDashboard";
import { SKELETON_SALES_CHARTS, SKELETON_SALES_KPIS, SKELETON_SALES_TABLES } from "@/features/crm/constants/skeletons";
import { Phantom } from "@/shared/components/Phantom";


const tiles = (labels: string[]) => labels.map((label) => <SalesKpiTile key={label} label={label} value="000" hint="Hint text" />);
const chart = (title: string, height: string) => (
  <ChartCard key={title} title={title}>
    <div className={`${height} rounded-lg`} />
  </ChartCard>
);

export function SalesDashboardSkeleton() {
  return (
    <Phantom>
      <div className="space-y-5">
        <div className="h-11 rounded-xl border border-border" />
        <div className={SALES_KPI_STRIP_CLASS}>{tiles(SKELETON_SALES_KPIS)}</div>
        <div className="grid gap-5 lg:grid-cols-2">{SKELETON_SALES_CHARTS.map((title) => chart(title, "h-64"))}</div>
        {SKELETON_SALES_TABLES.map((title) => chart(title, "h-48"))}
      </div>
    </Phantom>
  );
}
