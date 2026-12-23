import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router";

import { AgencyAnalyticsSection } from "@/components/analytics/AgencyAnalyticsSection";
import { AnalyticsTabNav } from "@/components/analytics/AnalyticsTabNav";
import { PageLayout } from "@/components/layout/PageLayout";
import { DateFilters } from "@/components/shared/DateFilters";
import { TableFilters } from "@/components/shared/TableFilters";
import { ANALYTICS_TAB_PARAM, ANALYTICS_TABS, readAnalyticsTab } from "@/constants/analytics/analyticsTabs";
import { CRM_OVERVIEW_PATH } from "@/constants/routes/crmRoutes";
import { useDateFilters } from "@/hooks/shared/useDateFilters";

// The sales numbers moved to CRM → Overview: old `?tab=sales` links go there
export function AnalyticsPage() {
  const [searchParams] = useSearchParams();
  if (searchParams.get(ANALYTICS_TAB_PARAM) === "sales") return <Navigate to={CRM_OVERVIEW_PATH} replace />;
  return <AgencyAnalytics />;
}

// Charts and tables about posts, clients and the team, one tab each. The address holds the open tab
function AgencyAnalytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabInAddress = searchParams.get(ANALYTICS_TAB_PARAM);
  const activeTab = readAnalyticsTab(tabInAddress);
  const { filter, periodLabel, dateFilterProps } = useDateFilters();

  const openTab = (tab) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set(ANALYTICS_TAB_PARAM, tab);
        return next;
      },
      { replace: true },
    );

  // Write the open tab in the address when it is missing or unknown there
  useEffect(() => {
    if (tabInAddress !== activeTab) openTab(activeTab);
  });

  return (
    <PageLayout
      heading="Analytics"
      description="Explore posts, clients, team members, and agency-wide publishing performance."
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <AnalyticsTabNav tabs={ANALYTICS_TABS} activeTab={activeTab} onTabChange={openTab} />
        <TableFilters title="Date filters" activeCount={1} className="w-full sm:w-auto">
          <DateFilters {...dateFilterProps} />
        </TableFilters>
      </div>

      <AgencyAnalyticsSection activeTab={activeTab} filter={filter} periodLabel={periodLabel} />
    </PageLayout>
  );
}
