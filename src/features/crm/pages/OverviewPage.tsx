import { CrmTabsNav } from "@/features/crm/components/CrmTabsNav";
import { SalesDashboardPanel } from "@/features/crm/components/overview/SalesDashboardPanel";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { PageShell } from "@/shared/components/PageShell";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";

export function OverviewPage() {
  const { filter, periodLabel, dateFilterProps } = useDateFiltersTwo();

  return (
    <PageShell heading="Overview" description="How your pipeline is doing.">
      <CrmTabsNav />
      <ListingFiltersChrome title="Date filters" activeCount={1} className="w-full sm:w-auto">
        <DateFiltersTwo {...dateFilterProps} />
      </ListingFiltersChrome>
      <SalesDashboardPanel filter={filter} periodLabel={periodLabel} />
    </PageShell>
  );
}
