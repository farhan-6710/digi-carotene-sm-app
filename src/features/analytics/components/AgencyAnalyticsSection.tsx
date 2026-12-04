import { AnalyticsTabPanel } from "@/features/analytics/components/AnalyticsTabPanel";
import { useAnalyticsData } from "@/features/analytics/hooks/useAnalyticsData";
import type { AgencyAnalyticsSectionProps } from "@/features/analytics/types/components";
import { ErrorBanner } from "@/shared/components/ErrorBanner";

/** Posts / Clients / Team / Agency tabs (loads the agency dataset only when one of them is open). */
export function AgencyAnalyticsSection({ activeTab, filter, periodLabel }: AgencyAnalyticsSectionProps) {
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
