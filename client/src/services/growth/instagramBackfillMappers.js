export function mapMetaMediaTypeToDb(mediaType, productType) {
  if (productType === "REELS" || mediaType === "REELS") return "REEL";
  if (mediaType === "CAROUSEL_ALBUM") return "CAROUSEL";
  if (mediaType === "VIDEO") return "VIDEO";
  return "IMAGE";
}

export function resolvePostThumbnail(item, mediaType) {
  if (mediaType === "IMAGE" || mediaType === "CAROUSEL") {
    return item.media_url?.trim() || null;
  }
  if (mediaType === "REEL" || mediaType === "VIDEO") {
    return item.thumbnail_url?.trim() || item.media_url?.trim() || null;
  }
  return null;
}

export function mapMediaToInsert(item, mediaType, insights) {
  return {
    postId: item.id,
    caption: item.caption?.trim() || "(No caption)",
    mediaType,
    createdAt: item.timestamp ?? new Date().toISOString(),
    reach: insights.reach,
    impressions: insights.impressions,
    likes: item.like_count ?? 0,
    comments: item.comments_count ?? 0,
    saves: insights.saves,
    shares: insights.shares,
    reposts: insights.reposts,
    postThumbnail: resolvePostThumbnail(item, mediaType),
  };
}
