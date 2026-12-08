import { ChartCard } from "@/features/analytics/components/ChartCard";
import { SalesKpiTile } from "@/features/crm/components/overview/SalesKpiTile";
import { Phantom } from "@/shared/components/Phantom";

const KPIS = ["New leads", "Won", "Win rate", "Won value", "Speed to lead", "Sales cycle"];
const HEALTH = ["Overdue", "Due today", "No next step"];
const CHARTS = ["Funnel", "Lost reasons"];
const TABLES = ["Source performance", "Rep activity", "Activity"];

const tiles = (labels: string[]) => labels.map((label) => <SalesKpiTile key={label} label={label} value="000" hint="Hint text" />);
const chart = (title: string, height: string) => (
  <ChartCard key={title} title={title}>
    <div className={`${height} rounded-lg`} />
  </ChartCard>
);

export function SalesDashboardSkeleton() {
  return (
    <Phantom>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">{tiles(KPIS)}</div>
        <section className="space-y-3">
          <h3 className="text-sm font-semibold">Follow-up health</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">{tiles(HEALTH)}</div>
        </section>
        <div className="grid gap-6 lg:grid-cols-2">{CHARTS.map((title) => chart(title, "h-64"))}</div>
        {TABLES.map((title) => chart(title, "h-48"))}
      </div>
    </Phantom>
  );
}
