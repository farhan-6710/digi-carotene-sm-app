import { sumFollowersGained } from "@/utils/results/social-media/instagramPostMetrics";

const countInteractions = (post) => post.likes + post.comments + post.saves + post.shares + post.reposts;
const sum = (rows, getValue) => rows.reduce((total, row) => total + getValue(row), 0);

// What the overview compares, for the posts and followers of one period on Instagram.
// newFollowers is undefined without any day, because that means unknown and not 0
export function sumInstagram(posts, followerDays) {
  return {
    newFollowers: followerDays.length > 0 ? sumFollowersGained(followerDays) : undefined,
    reach: sum(posts, (post) => post.reach),
    interactions: sum(posts, countInteractions),
  };
}

// The same for a Facebook Page. Facebook gives views in place of the reach
export function sumFacebook(numbers) {
  return {
    newFollowers: numbers.fanAdds,
    reach: numbers.pageImpressions,
    interactions: numbers.pageEngagements,
  };
}

// The rows of the chart: a day with some of its numbers
export function toInstagramChartRows(posts, followerDays) {
  return [
    ...followerDays.map((day) => ({ date: day.date, newFollowers: day.followers_gained })),
    ...posts.map((post) => ({
      ...post,
      date: post.created_at.slice(0, 10),
      views: post.impressions,
      interactions: countInteractions(post),
    })),
  ];
}

export const toFacebookChartRows = (numbers) =>
  numbers.dailyRows.map((day) => ({
    date: day.date,
    newFollowers: day.newFollowers,
    views: day.reach,
    interactions: day.engagement,
  }));

// How each format did, the best first: { format, count, reach, engagement }, with averages for one post
export function buildFormatResults(posts) {
  const formats = [...new Set(posts.map((post) => post.mediaType))];
  return formats
    .map((format) => {
      const own = posts.filter((post) => post.mediaType === format);
      return {
        format,
        count: own.length,
        reach: Math.round(sum(own, (post) => post.reach) / own.length),
        engagement: sum(own, (post) => post.engagementRate) / own.length,
      };
    })
    .sort((a, b) => b.engagement - a.engagement);
}
