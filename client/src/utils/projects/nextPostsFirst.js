// The posts that still have to go out, the next one on top, then the posted ones, the last one on top
export function nextPostsFirst(posts) {
  const byDay = [...posts].sort((a, b) => a.to_be_posted_date.localeCompare(b.to_be_posted_date));
  const isPosted = (post) => post.status === "posted";
  return [...byDay.filter((post) => !isPosted(post)), ...byDay.filter(isPosted).reverse()];
}
