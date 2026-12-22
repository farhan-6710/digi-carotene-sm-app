import { AnalyticsTabPanel } from "@/components/analytics/AnalyticsTabPanel";
import { useAnalyticsData } from "@/hooks/analytics/useAnalyticsData";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

/** Posts / Clients / Team / Agency tabs (loads the agency dataset only when one of them is open). */
export function AgencyAnalyticsSection({ activeTab, filter, periodLabel }) {
  const { data, filteredPosts, isLoading, error, reload } = useAnalyticsData(filter);

  return (
    <>
      {error ? <ErrorBanner message={error} onRetry={() => void reload()} /> : null}
      <AnalyticsTabPanel
        activeTab={activeTab}
        data={data}
        filteredPosts={filteredPosts}
        filter={filter}
        periodLabel={periodLabel}
        isLoading={isLoading}
      />
    </>
  );
}
