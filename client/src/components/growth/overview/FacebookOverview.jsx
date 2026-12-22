import { GrowthDashboardCharts } from "@/components/growth/charts/GrowthDashboardCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { useFacebookOrganicAnalytics } from "@/hooks/growth/content/useFacebookOrganicAnalytics";
import {
  buildFacebookContentTypeSplit,
  buildFacebookDashboardStatCards,
} from "@/utils/growth/content/facebookStatCards";

// The overview of one Facebook Page. Its numbers come live from Meta
export function FacebookOverview({ account, range }) {
  const { analytics, isLoading, error, reload } = useFacebookOrganicAnalytics(account, range);

  if (error) return <ErrorBanner message={error} onRetry={() => void reload()} />;

  return (
    <>
      <StatsCards cards={buildFacebookDashboardStatCards(account, analytics)} isLoading={isLoading} />
      {isLoading ? (
        <ChartSkeleton count={2} />
      ) : (
        <GrowthDashboardCharts
          isFacebook
          postsDataRows={analytics.dailyRows}
          contentTypeSplit={buildFacebookContentTypeSplit(analytics.posts)}
        />
      )}
    </>
  );
}
