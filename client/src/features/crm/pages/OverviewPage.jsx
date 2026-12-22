import { CrmSection } from "@/features/crm/components/CrmSection";
import { SalesDashboardPanel } from "@/features/crm/components/overview/SalesDashboardPanel";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";

export function OverviewPage() {
  const { filter, periodLabel, dateFilterProps } = useDateFiltersTwo();

  return (
    <CrmSection>
      <SalesDashboardPanel
        filter={filter}
        periodLabel={periodLabel}
        dateFilters={
          <ListingFiltersChrome title="Date filters" activeCount={1} className="w-full sm:w-auto">
            <DateFiltersTwo {...dateFilterProps} />
          </ListingFiltersChrome>
        }
      />
    </CrmSection>
  );
}
