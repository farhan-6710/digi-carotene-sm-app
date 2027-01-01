import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChartSpline } from "lucide-react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { PostsOnTimeChart } from "@/components/dashboard/PostsOnTimeChart";
import { Frame, FramePanel } from "@/components/reui/frame";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { fetchPosts } from "@/services/posts/postsService";
import { buildPostsOnTime, getFirstMonths } from "@/utils/dashboard/postsOnTime";
import { getMonthDays } from "@/utils/posts/monthDays";

// Fetch all posts planned in a month. "Projects behind" and the clients report use the same ones
function postsOfMonthQuery({ year, month }) {
  const { from, to } = getMonthDays(year, month);
  return { queryKey: QUERY_KEYS.REPORT_POSTS(from, to), queryFn: () => fetchPosts({ from, to }) };
}

// One number above the chart. dot: the colour of its line. isMain: the largest one
function ChartNumber({ label, value, dot, isMain }) {
  return (
    <div className="flex min-w-0 flex-col justify-between gap-1 px-3 py-3 first:pl-card last:pr-card sm:px-card">
      <dt className="text-xs text-pretty text-muted-foreground">
        {dot ? <span aria-hidden="true" className={cn("mr-1.5 inline-block size-2 rounded-full", dot)} /> : null}
        {label}
      </dt>
      <dd className={cn("font-semibold tabular-nums", isMain ? "big-number" : "text-base")}>{value}</dd>
    </div>
  );
}

// Do posts go out on the day they were planned for, and are there more than in the month before?
export function PostsOnTime() {
  const [primary, setPrimary] = useState(() => getFirstMonths().primary);
  const [compare, setCompare] = useState(() => getFirstMonths().compare);

  const primaryPosts = useQuery(postsOfMonthQuery(primary));
  const comparePosts = useQuery(postsOfMonthQuery(compare));
  const parts = [
    { name: "posts of the first month", query: primaryPosts },
    { name: "posts of the second month", query: comparePosts },
  ];
  const isLoading = primaryPosts.isPending || comparePosts.isPending;
  const hasBoth = primaryPosts.data && comparePosts.data;
  const chart = hasBoth
    ? buildPostsOnTime({ primary, compare, primaryPosts: primaryPosts.data, comparePosts: comparePosts.data })
    : null;

  return (
    <FadeIn as="section" aria-labelledby="posts-on-time-title" className="min-w-0">
      <Frame>
        <DashboardCardHeading id="posts-on-time-title" icon={ChartSpline} title="Posts on time">
          {/* On a phone without the calendar icons, so that both months fit in one line */}
          <div className="flex flex-wrap items-center gap-controls max-sm:[&>button>svg:first-child]:hidden">
            <PeriodPicker label="First month" value={primary} onChange={setPrimary} presets={[]} hasDates={false} />
            <span className="text-xs text-muted-foreground">vs</span>
            <PeriodPicker label="Second month" value={compare} onChange={setCompare} presets={[]} hasDates={false} />
          </div>
        </DashboardCardHeading>

        <FramePanel className="p-0">
          <LoadErrors parts={parts} />

          <FadeInOnChange tab={JSON.stringify([primary, compare, Boolean(chart)])}>
            {isLoading && !chart ? (
              <div className="p-card">
                <LoadingSkeleton>
                  <div className="h-80 rounded-lg" />
                </LoadingSkeleton>
              </div>
            ) : null}

            {chart ? (
              <>
                <dl className="grid grid-cols-3 divide-x border-b">
                  <ChartNumber
                    label="Posted on time"
                    value={chart.onTimePercent === null ? "—" : `${chart.onTimePercent}%`}
                    isMain
                  />
                  <ChartNumber label={`Posted in ${chart.primaryLabel}`} value={chart.primaryTotal} dot="bg-chart-1" />
                  <ChartNumber
                    label={`Posted in ${chart.compareLabel}, ${chart.comparedDays}`}
                    value={chart.compareTotal}
                    dot="bg-chart-2"
                  />
                </dl>
                <div className="p-card">
                  <PostsOnTimeChart chart={chart} />
                </div>
              </>
            ) : null}
          </FadeInOnChange>
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}
