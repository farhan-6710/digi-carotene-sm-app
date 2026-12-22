export function mapFacebookPostToPostRow(post) {
  const likes = post.reactions?.summary?.total_count ?? 0;
  const comments = post.comments?.summary?.total_count ?? 0;
  const shares = post.shares?.count ?? 0;
  const interactions = likes + comments + shares;
  const createdAt = post.created_time ?? new Date().toISOString();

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
    // No post-level reach from current Graph fields — show interactions as a count score.
    engagementRate: interactions,
    postedAt: createdAt,
    postThumbnail: null,
  };
}

export function mapFacebookPostsToContentRows(posts) {
  return posts.map((post) => ({
    id: post.id,
    caption: post.caption,
    mediaType: "Post",
    reach: post.reach,
    views: post.views,
    likes: post.likes,
    comments: post.comments,
    saves: post.saves,
    shares: post.shares,
    reposts: post.reposts,
    engagementRate: post.engagementRate,
    postThumbnail: post.postThumbnail,
    linkToDetail: false,
  }));
}
