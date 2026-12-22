import { GrowthContentPerformanceCharts } from "@/components/growth/charts/GrowthContentPerformanceCharts";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { StatsCards } from "@/components/shared/StatsCards";
import { useFacebookOrganicAnalytics } from "@/hooks/growth/content/useFacebookOrganicAnalytics";
import {
  buildFacebookContentStatCards,
  buildFacebookContentTypeSplit,
  buildFacebookEngagementByType,
} from "@/utils/growth/content/facebookStatCards";

// How the Facebook posts of the period did. The numbers come live from Meta
export function FacebookContent({ account, range }) {
  const { analytics, isLoading, error, reload } = useFacebookOrganicAnalytics(account, range);

  if (error) return <ErrorBanner message={error} onRetry={() => void reload()} />;

  return (
    <>
      <StatsCards cards={buildFacebookContentStatCards(analytics.posts)} isLoading={isLoading} />
      {isLoading ? (
        <ChartSkeleton count={2} />
      ) : (
        <GrowthContentPerformanceCharts
          isFacebook
          typeSplit={buildFacebookContentTypeSplit(analytics.posts)}
          engagementByType={buildFacebookEngagementByType(analytics.posts)}
          postRows={analytics.contentRows}
        />
      )}
    </>
  );
}
