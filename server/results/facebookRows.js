import { isInDays } from "./resultsDates";

// Turns the answers of Meta about a Facebook Page into what the screens show

const VIEWS = ["page_media_view", "page_impressions"];
const ENGAGEMENTS = ["page_post_engagements"];
const FOLLOWS = ["page_daily_follows_unique", "page_daily_follows", "page_fan_adds"];

// One post. Meta gives no reach here, so the reactions, comments and shares together are its score
function toPost(post) {
  const likes = post.reactions?.summary?.total_count ?? 0;
  const comments = post.comments?.summary?.total_count ?? 0;
  const shares = post.shares?.count ?? 0;
  return {
    id: post.id,
    caption: post.message?.trim() || "Untitled post",
    mediaType: "Post",
    reach: 0,
    views: 0,
    likes,
    comments,
    saves: 0,
    shares,
    reposts: 0,
    engagementRate: likes + comments + shares,
    postedAt: post.created_time,
    postThumbnail: null,
    linkToDetail: false,
  };
}

// The Page in these days: { dailyRows, posts, pageImpressions, pageEngagements, fanAdds }. `insights` has a list of
// days for each number and each part of the period
export function buildFacebookNumbers({ followers, days, insights, posts }) {
  const points = insights.flatMap(({ name, values }) =>
    (values ?? []).map((point) => ({ name, date: (point.end_time ?? "").slice(0, 10), value: point.value ?? 0 })),
  );
  const sum = (names, date) =>
    points
      .filter((point) => names.includes(point.name) && (!date || point.date === date))
      .reduce((total, point) => total + point.value, 0);
  const dates = [...new Set(points.map((point) => point.date))].filter(Boolean).sort();

  return {
    dailyRows: dates.map((date) => ({
      date,
      followers,
      newFollowers: sum(FOLLOWS, date),
      reach: sum(VIEWS, date),
      impressions: sum(VIEWS, date),
      engagement: sum(ENGAGEMENTS, date),
      likes: 0,
      comments: 0,
      shares: 0,
      reposts: 0,
      saves: 0,
    })),
    posts: posts
      .filter((post) => isInDays(post.created_time, days))
      .map(toPost)
      .sort((a, b) => b.postedAt.localeCompare(a.postedAt)),
    pageImpressions: sum(VIEWS),
    pageEngagements: sum(ENGAGEMENTS),
    fanAdds: sum(FOLLOWS),
  };
}
