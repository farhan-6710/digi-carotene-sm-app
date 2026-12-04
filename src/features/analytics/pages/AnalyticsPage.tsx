import { AgencyAnalyticsSection } from "@/features/analytics/components/AgencyAnalyticsSection";
import { AnalyticsTabNav } from "@/features/analytics/components/AnalyticsTabNav";
import { SalesDashboardPanel } from "@/features/analytics/components/sales/SalesDashboardPanel";
import { SALES_ANALYTICS_TAB } from "@/features/analytics/constants/analyticsTabs";
import { useAnalyticsTab } from "@/features/analytics/hooks/useAnalyticsTab";
import { CrmConfigProvider } from "@/features/crm/providers/CrmConfigProvider";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";

export function AnalyticsPage() {
  const { tabs, activeTab, setActiveTab } = useAnalyticsTab();
  const { filter, periodLabel, dateFilterProps } = useDateFiltersTwo();
  const isSales = activeTab === SALES_ANALYTICS_TAB;

  return (
    <PageContent>
      <PageHeader
        heading="Analytics"
        description={
          isSales
            ? "Leads by stage, which sources produce clients, who is doing the work, and what is overdue."
            : "Explore posts, clients, team members, and agency-wide publishing performance."
        }
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <AnalyticsTabNav tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        <ListingFiltersChrome
          title="Date filters"
          activeCount={1}
          className="w-full sm:w-auto"
        >
          <DateFiltersTwo {...dateFilterProps} />
        </ListingFiltersChrome>
      </div>

      {isSales ? (
        <CrmConfigProvider>
          <SalesDashboardPanel filter={filter} periodLabel={periodLabel} />
        </CrmConfigProvider>
      ) : (
        <AgencyAnalyticsSection activeTab={activeTab} filter={filter} periodLabel={periodLabel} />
      )}
    </PageContent>
  );
}
