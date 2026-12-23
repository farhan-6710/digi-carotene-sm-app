import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TeamPostingAreaChart } from "@/components/dashboard/TeamPostingAreaChart";
import { TeamPostingGrowthBadge } from "@/components/dashboard/TeamPostingGrowthBadge";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchPostedPostsForMonth } from "@/services/posts/postsService";
import {
  buildPublishingComparisonChart,
  formatGrowthLabel,
  getFirstMonths,
} from "@/utils/dashboard/publishingComparisonUtils";

// Fetch the posts that were planned in a month and are posted
const postedPostsQuery = ({ year, month }) => ({
  queryKey: QUERY_KEYS.POSTED_POSTS(year, month),
  queryFn: () => fetchPostedPostsForMonth(year, month),
});

// The posted posts of two months, day by day
export function TeamPostingChart() {
  const [primary, setPrimary] = useState(() => getFirstMonths().primary);
  const [compare, setCompare] = useState(() => getFirstMonths().compare);

  const primaryPosts = useQuery(postedPostsQuery(primary));
  const comparePosts = useQuery(postedPostsQuery(compare));
  const failed = [primaryPosts, comparePosts].filter((posts) => posts.isError);
  const retry = () => failed.forEach((posts) => void posts.refetch());

  // Null until both months are loaded
  const chart = useMemo(() => {
    if (!primaryPosts.data || !comparePosts.data) return null;
    return buildPublishingComparisonChart({
      primary,
      compare,
      primaryPosts: primaryPosts.data,
      comparePosts: comparePosts.data,
    });
  }, [primary, compare, primaryPosts.data, comparePosts.data]);

  const growthLabel = chart && formatGrowthLabel(chart.growthPercent, chart.compareLabel);

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="section-title">Posts Publishing Comparison</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Posted posts by schedule day — pick any two months to compare.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PeriodPicker label="First month" value={primary} onChange={setPrimary} presets={[]} hasDates={false} />
          <span className="text-xs text-muted-foreground">vs</span>
          <PeriodPicker label="Second month" value={compare} onChange={setCompare} presets={[]} hasDates={false} />
          {growthLabel ? <TeamPostingGrowthBadge label={growthLabel} isUp={chart.growthPercent >= 0} /> : null}
        </div>
      </div>

      {failed.length > 0 ? <ErrorBanner message={failed[0].error.message} onRetry={retry} /> : null}

      {chart ? (
        <div className="h-[300px] w-full">
          <TeamPostingAreaChart
            points={chart.points}
            config={{
              currentMonth: { label: chart.primaryLabel, color: "var(--primary)" },
              previousMonth: { label: chart.compareLabel, color: "var(--chart-2)" },
            }}
          />
        </div>
      ) : failed.length > 0 ? null : (
        <LoadingSkeleton>
          <div className="h-[300px] rounded-lg" />
        </LoadingSkeleton>
      )}
    </div>
  );
}
