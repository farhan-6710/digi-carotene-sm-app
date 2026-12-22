import { Navigate, useSearchParams } from "react-router";

import { AgencyAnalyticsSection } from "@/components/analytics/AgencyAnalyticsSection";
import { AnalyticsTabNav } from "@/components/analytics/AnalyticsTabNav";
import { useAnalyticsTab } from "@/hooks/analytics/useAnalyticsTab";
import { ANALYTICS_TAB_PARAM } from "@/constants/analytics/analyticsTabs";
import { CRM_OVERVIEW_PATH } from "@/constants/routes/crmRoutes";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { useDateFilters } from "@/hooks/shared/useDateFilters";

/** Sales numbers moved to CRM → Overview; old `?tab=sales` links go there. */
export function AnalyticsPage() {
  const [params] = useSearchParams();
  if (params.get(ANALYTICS_TAB_PARAM) === "sales") return <Navigate to={CRM_OVERVIEW_PATH} replace />;
  return <AgencyAnalyticsView />;
}

function AgencyAnalyticsView() {
  const { tabs, activeTab, setActiveTab } = useAnalyticsTab();
  const { filter, periodLabel, dateFilterProps } = useDateFilters();

  return (
    <PageContent>
      <PageHeader
        heading="Analytics"
        description="Explore posts, clients, team members, and agency-wide publishing performance."
      />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <AnalyticsTabNav tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        <TableFilters
          title="Date filters"
          activeCount={1}
          className="w-full sm:w-auto"
        >
          <DateFilters {...dateFilterProps} />
        </TableFilters>
      </div>

      <AgencyAnalyticsSection activeTab={activeTab} filter={filter} periodLabel={periodLabel} />
    </PageContent>
  );
}
