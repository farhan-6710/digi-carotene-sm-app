import { Fragment, useMemo } from "react";

import { BestPostsCard } from "@/components/growth/social-media/BestPostsCard";
import { OverviewNumbers } from "@/components/growth/social-media/OverviewNumbers";
import { SocialMediaChart } from "@/components/growth/social-media/SocialMediaChart";
import { ChartSkeleton } from "@/components/shared/ChartSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { INSTAGRAM_CHART_NUMBERS } from "@/constants/growth/social-media/socialMedia";
import { useInstagramNumbers } from "@/hooks/growth/social-media/useInstagramNumbers";
import { countFollowers, toPostRow } from "@/utils/growth/content/instagramPostMetrics";
import { countFollowersBefore, getPeriodBefore } from "@/utils/growth/social-media/comparePeriods";
import { sumInstagram, toInstagramChartRows } from "@/utils/growth/social-media/overviewNumbers";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

const BEST_BY = { value: "reach", unit: "reached" };

// The overview of one Instagram account: is it growing, and which posts worked best.
// profile: undefined when the account has no Instagram profile yet, so there are no posts to load
export function InstagramOverview({ account, profile, range }) {
  const lastDay = account.last_synced_at ? serializeUrlDate(new Date(account.last_synced_at)) : null;
  const periodBefore = getPeriodBefore(range, lastDay);

  const now = useInstagramNumbers(profile, range);
  // Without the period before, the page still works. It only compares nothing
  const before = useInstagramNumbers(periodBefore ? profile : undefined, periodBefore ?? {});

  const chartRows = useMemo(() => toInstagramChartRows(now.posts, now.followerDays), [now.posts, now.followerDays]);

  return (
    // key: another account or period comes in softly again
    <Fragment key={`${account.id} ${range.from} ${range.to}`}>
      {now.error ? <ErrorBanner message={now.error} onRetry={now.retry} /> : null}

      {/* The cards need both, so one that did not load never shows as 0 */}
      {now.isLoadingError ? null : (
        <>
          <OverviewNumbers
            followers={countFollowers(account, profile)}
            now={sumInstagram(now.posts, now.followerDays)}
            before={
              before.isLoaded
                ? {
                    ...sumInstagram(before.posts, []),
                    newFollowers: countFollowersBefore(now.followerDays, before.followerDays),
                  }
                : undefined
            }
            periodBefore={periodBefore}
            reachLabel="Reach"
            isLoading={now.isLoading}
          />
          {now.isLoading ? (
            <ChartSkeleton count={2} />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
              <SocialMediaChart rows={chartRows} numbers={INSTAGRAM_CHART_NUMBERS} range={range} lastDay={lastDay} />
              <BestPostsCard posts={now.posts.map(toPostRow)} sortBy={BEST_BY} />
            </div>
          )}
        </>
      )}
    </Fragment>
  );
}
