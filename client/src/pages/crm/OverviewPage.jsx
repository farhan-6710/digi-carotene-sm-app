import { CrmSection } from "@/components/crm/CrmSection";
import { SalesDashboardPanel } from "@/components/crm/overview/SalesDashboardPanel";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { useDateFilters } from "@/hooks/shared/useDateFilters";

export function OverviewPage() {
  const { filter, periodLabel, dateFilterProps } = useDateFilters();

  return (
    <CrmSection>
      <SalesDashboardPanel
        filter={filter}
        periodLabel={periodLabel}
        dateFilters={
          <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
            <DateFilters {...dateFilterProps} />
          </TableFilters>
        }
      />
    </CrmSection>
  );
}
