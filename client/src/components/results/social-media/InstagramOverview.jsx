import { Fragment, useMemo } from "react";

import { BestPostsCard } from "@/components/results/social-media/BestPostsCard";
import { OverviewNumbers } from "@/components/results/social-media/OverviewNumbers";
import { SocialMediaChart } from "@/components/results/social-media/SocialMediaChart";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { INSTAGRAM_CHART_NUMBERS } from "@/constants/results/social-media/socialMedia";
import { useInstagramNumbers } from "@/hooks/results/social-media/useInstagramNumbers";
import { countFollowers, toPostRow } from "@/utils/results/social-media/instagramPostMetrics";
import { countFollowersBefore, getPeriodBefore, hasNumbersIn } from "@/utils/results/social-media/comparePeriods";
import { sumInstagram, toInstagramChartRows } from "@/utils/results/social-media/overviewNumbers";
import { toIsoDay } from "@/utils/shared/isoDay";

const BEST_BY = { value: "reach", unit: "reached" };

// The overview of one Instagram account: is it growing, and which posts worked best.
// profile: undefined when the account has no Instagram profile yet, so there are no posts to load
export function InstagramOverview({ account, profile, range }) {
  const lastDay = account.last_synced_at ? toIsoDay(new Date(account.last_synced_at)) : null;
  const periodBefore = getPeriodBefore(range, lastDay);

  const now = useInstagramNumbers(profile, range);
  // Without the period before, the page still works. It only compares nothing
  const before = useInstagramNumbers(periodBefore ? profile : undefined, periodBefore ?? {});

  const beforeNumbers = before.isLoaded
    ? {
        ...sumInstagram(before.posts, []),
        newFollowers: countFollowersBefore(now.followerDays, before.followerDays),
      }
    : undefined;

  const chartRows = useMemo(() => toInstagramChartRows(now.posts, now.followerDays), [now.posts, now.followerDays]);

  return (
    // key: another account or period comes in softly again
    <Fragment key={`${account.id} ${range.from} ${range.to}`}>
      {now.error ? <ErrorBanner message={now.error} onRetry={now.retry} /> : null}

      {/* The cards need both answers, so one that did not load never shows as 0 */}
      {now.isLoadingError ? null : (
        <OverviewNumbers
          followers={countFollowers(account, profile)}
          now={sumInstagram(now.posts, now.followerDays)}
          before={beforeNumbers}
          periodBefore={periodBefore}
          hasNumbers={hasNumbersIn(range, lastDay)}
          reachLabel="Reach"
          isLoading={now.isLoading}
        />
      )}
      {now.isLoading && !now.isLoadingError ? <ChartSkeleton count={2} /> : null}
      {!now.isLoading && !now.isLoadingError ? (
        <div className="grid gap-section lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <SocialMediaChart rows={chartRows} numbers={INSTAGRAM_CHART_NUMBERS} range={range} lastDay={lastDay} />
          <BestPostsCard posts={now.posts.map(toPostRow)} sortBy={BEST_BY} />
        </div>
      ) : null}
    </Fragment>
  );
}
