// Turns the answers of Meta about an Instagram account into rows for the database

export function mapMetaMediaTypeToDb(mediaType, productType) {
  if (productType === "REELS" || mediaType === "REELS") return "REEL";
  if (mediaType === "CAROUSEL_ALBUM") return "CAROUSEL";
  if (mediaType === "VIDEO") return "VIDEO";
  return "IMAGE";
}

// The picture of a post: a video has its own still
export function resolvePostThumbnail(post, mediaType) {
  const picture = post.media_url?.trim() || null;
  const isVideo = mediaType === "REEL" || mediaType === "VIDEO";
  return isVideo ? post.thumbnail_url?.trim() || picture : picture;
}

// One post with its numbers: { reach, impressions, saves, shares, reposts }
export function toPost(post, numbers) {
  const media_type = mapMetaMediaTypeToDb(post.media_type, post.media_product_type);
  return {
    post_id: post.id,
    caption: post.caption?.trim() || "(No caption)",
    media_type,
    created_at: post.timestamp,
    likes: post.like_count ?? 0,
    comments: post.comments_count ?? 0,
    ...numbers,
    post_thumbnail: resolvePostThumbnail(post, media_type),
  };
}

// The followers gained on each day. Meta sends a number as it is, or inside { value }
export function toFollowerDays(answer) {
  const metric = answer.data?.find((one) => one.name === "follower_count");
  return (metric?.values ?? [])
    .filter((point) => point.end_time)
    .map(({ end_time, value }) => ({
      date: end_time.slice(0, 10),
      followers_gained: Math.round(Number(value?.value ?? value) || 0),
    }));
}
