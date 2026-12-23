import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChartSpline } from "lucide-react";

import { DashboardCardHeading } from "@/components/dashboard/DashboardCardHeading";
import { LoadErrors } from "@/components/dashboard/LoadErrors";
import { PostsOnTimeChart } from "@/components/dashboard/PostsOnTimeChart";
import { FadeIn } from "@/components/shared/FadeIn";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { fetchPosts } from "@/services/posts/postsService";
import { buildPostsOnTime, getFirstMonths } from "@/utils/dashboard/postsOnTime";
import { getMonthDays } from "@/utils/posts/monthDays";

// Fetch all posts planned in a month. "Projects behind" and the clients report use the same ones
function postsOfMonthQuery({ year, month }) {
  const { from, to } = getMonthDays(year, month);
  return { queryKey: QUERY_KEYS.REPORT_POSTS(from, to), queryFn: () => fetchPosts({ all: true, from, to }) };
}

// One number below the chart. dot: the colour of its line in the chart
function ChartNumber({ value, label, dot }) {
  return (
    <div className="min-w-0 px-3 first:pl-0 last:pr-0 sm:px-4">
      <dd className="flex items-center gap-2 big-number tabular-nums">
        {dot ? <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", dot)} /> : null}
        {value}
      </dd>
      <dt className="mt-1 text-xs text-muted-foreground max-sm:text-pretty">{label}</dt>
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
    <FadeIn as="section" aria-labelledby="posts-on-time-title" className="flex h-full min-w-0 flex-col raised-card">
      <DashboardCardHeading id="posts-on-time-title" icon={ChartSpline} title="Posts on time">
        <div className="grid w-full grid-cols-[1fr_auto] items-center gap-2 sm:flex sm:w-auto sm:flex-wrap">
          <PeriodPicker label="First month" value={primary} onChange={setPrimary} presets={[]} hasDates={false} />
          <span className="text-xs text-muted-foreground">vs</span>
          <PeriodPicker label="Second month" value={compare} onChange={setCompare} presets={[]} hasDates={false} />
        </div>
      </DashboardCardHeading>

      <LoadErrors parts={parts} />

      <TabFadeIn tab={JSON.stringify([primary, compare, Boolean(chart)])} className="flex flex-1 flex-col">
        {isLoading && !chart ? (
          <LoadingSkeleton>
            <div className="mx-4 mb-4 h-80 rounded-lg sm:mx-5 sm:mb-5" />
          </LoadingSkeleton>
        ) : null}

        {chart ? (
          <div className="flex flex-1 flex-col gap-4 px-4 pb-4 sm:px-5 sm:pb-5">
            <div className="h-60 lg:h-auto lg:min-h-60 lg:flex-1">
              <PostsOnTimeChart chart={chart} />
            </div>
            <dl className="grid grid-cols-3 divide-x">
              <ChartNumber
                value={chart.onTimePercent === null ? "—" : `${chart.onTimePercent}%`}
                label="Posted on the planned day"
              />
              <ChartNumber value={chart.primaryTotal} label={`Posted in ${chart.primaryLabel}`} dot="bg-(--chart-1)" />
              <ChartNumber
                value={chart.compareTotal}
                label={`Posted in ${chart.compareLabel}, ${chart.comparedDays}`}
                dot="bg-attention"
              />
            </dl>
          </div>
        ) : null}
      </TabFadeIn>
    </FadeIn>
  );
}
