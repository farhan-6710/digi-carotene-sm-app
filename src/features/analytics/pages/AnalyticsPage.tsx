import { Navigate, useSearchParams } from "react-router";

import { AgencyAnalyticsSection } from "@/features/analytics/components/AgencyAnalyticsSection";
import { AnalyticsTabNav } from "@/features/analytics/components/AnalyticsTabNav";
import { useAnalyticsTab } from "@/features/analytics/hooks/useAnalyticsTab";
import { ANALYTICS_TAB_PARAM } from "@/features/analytics/constants/analyticsTabs";
import { CRM_OVERVIEW_PATH } from "@/features/crm/constants/routes";
import { DateFiltersTwo } from "@/shared/components/DateFiltersTwo";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { useDateFiltersTwo } from "@/shared/hooks/useDateFiltersTwo";

/** Sales numbers moved to CRM → Overview; old `?tab=sales` links go there. */
export function AnalyticsPage() {
  const [params] = useSearchParams();
  if (params.get(ANALYTICS_TAB_PARAM) === "sales") return <Navigate to={CRM_OVERVIEW_PATH} replace />;
  return <AgencyAnalyticsView />;
}

function AgencyAnalyticsView() {
  const { tabs, activeTab, setActiveTab } = useAnalyticsTab();
  const { filter, periodLabel, dateFilterProps } = useDateFiltersTwo();

  return (
    <PageContent>
      <PageHeader
        heading="Analytics"
        description="Explore posts, clients, team members, and agency-wide publishing performance."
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

      <AgencyAnalyticsSection activeTab={activeTab} filter={filter} periodLabel={periodLabel} />
    </PageContent>
  );
}
