export function buildDailyMetricRows(
  byDate: Map<string, Record<string, number>>,
  currentFollowerTotal: number,
  options?: { followerCountIsDailyDelta?: boolean },
): Array<{
  metric_date: string;
  followers: number;
  new_followers: number;
  reach: number;
  impressions: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  reposts: number;
  saves: number;
  clicks: number;
}> {
  const dates = [...byDate.keys()].sort();
  let prevFollowers = currentFollowerTotal;
  const rows: Array<{
    metric_date: string;
    followers: number;
    new_followers: number;
    reach: number;
    impressions: number;
    engagement: number;
    likes: number;
    comments: number;
    shares: number;
    reposts: number;
    saves: number;
    clicks: number;
  }> = [];

  const followerCountIsDailyDelta = options?.followerCountIsDailyDelta ?? false;

  for (const date of dates) {
    const values = byDate.get(date) ?? {};
    const reach = Math.round(values.reach ?? 0);
    const likes = Math.round(values.likes ?? 0);
    const comments = Math.round(values.comments ?? 0);
    const shares = Math.round(values.shares ?? 0);
    const reposts = Math.round(values.reposts ?? 0);
    const saves = Math.round(values.saves ?? 0);
    const clicks = Math.round(values.clicks ?? values.page_consumptions_clicks ?? 0);
    const interactionTotal =
      likes +
      comments +
      shares +
      reposts;
    const engagement = Math.round(
      interactionTotal ||
        values.total_interactions ||
        values.page_post_engagements ||
        values.post_engagements ||
        0,
    );
    const impressions = Math.round(
      values.impressions ??
        values.page_media_view ??
        values.page_impressions ??
        values.views ??
        reach * 1.3,
    );

    let newFollowers: number;
    let followers: number;

    if (followerCountIsDailyDelta) {
      // Instagram follower_count with period=day is net new followers that day, not a total.
      newFollowers = Math.round(values.follower_count ?? 0);
      followers = 0;
    } else {
      followers = Math.round(
        values.follower_count ?? values.followers ?? prevFollowers,
      );
      newFollowers = Math.max(
        0,
        Math.round(
          values.page_daily_follows_unique ??
            values.page_daily_follows ??
            values.page_fan_adds ??
            followers - prevFollowers,
        ),
      );
      prevFollowers = followers;
    }

    rows.push({
      metric_date: date,
      followers,
      new_followers: newFollowers,
      reach,
      impressions,
      engagement,
      likes,
      comments,
      shares,
      reposts,
      saves,
      clicks,
    });
  }

  if (followerCountIsDailyDelta && rows.length > 0) {
    let runningTotal = currentFollowerTotal;
    for (const row of [...rows].sort((a, b) => b.metric_date.localeCompare(a.metric_date))) {
      row.followers = runningTotal;
      runningTotal -= row.new_followers;
    }
  }

  return rows;
}
