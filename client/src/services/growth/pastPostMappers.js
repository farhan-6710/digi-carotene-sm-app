export function mapPost(row) {
  return {
    id: String(row.id),
    accountId: row.account_id,
    postId: row.post_id,
    caption: row.caption,
    mediaType: row.media_type,
    createdAt: row.created_at,
    reach: row.reach,
    impressions: row.impressions,
    likes: row.likes,
    comments: row.comments,
    saves: row.saves,
    shares: row.shares,
    reposts: row.reposts ?? 0,
    postThumbnail: row.post_thumbnail ?? null,
  };
}
