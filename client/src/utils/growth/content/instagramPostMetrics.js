export function mapDbMediaTypeToUi(mediaType) {
  if (mediaType === "REEL" || mediaType === "VIDEO") return "Reel";
  if (mediaType === "CAROUSEL") return "Carousel";
  return "Image";
}

export function calcPostEngagementRate(post) {
  if (post.reach <= 0) return 0;
  const interactions =
    post.likes + post.comments + post.saves + post.shares + post.reposts;
  return Number(((interactions / post.reach) * 100).toFixed(1));
}

// A stored post as a row of the posts table. Facebook posts have rows of the same shape
export function toPostRow(post) {
  return {
    id: post.id,
    caption: post.caption,
    postedAt: post.created_at,
    mediaType: mapDbMediaTypeToUi(post.media_type),
    reach: post.reach,
    views: post.impressions,
    likes: post.likes,
    comments: post.comments,
    saves: post.saves,
    shares: post.shares,
    reposts: post.reposts,
    engagementRate: calcPostEngagementRate(post),
    postThumbnail: post.post_thumbnail,
  };
}

export function sumPostInteractionTotals(posts) {
  return posts.reduce(
    (totals, post) => ({
      likes: totals.likes + post.likes,
      comments: totals.comments + post.comments,
      saves: totals.saves + post.saves,
      shares: totals.shares + post.shares,
      reposts: totals.reposts + post.reposts,
      views: totals.views + post.impressions,
    }),
    { likes: 0, comments: 0, saves: 0, shares: 0, reposts: 0, views: 0 },
  );
}

// Refetch updates the followers of the profile, so that number is newer than the one of the account
export const countFollowers = (account, profile) => profile?.followers_count || account.followers;

export const sumFollowersGained = (days) => days.reduce((sum, day) => sum + day.followers_gained, 0);
