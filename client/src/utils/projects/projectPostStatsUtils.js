function countByStatus(posts, status) {
  return posts.filter((post) => post.status === status).length;
}

export function buildProjectPostStats(posts) {
  return {
    total: posts.length,
    posted: countByStatus(posts, "posted"),
    scheduled: countByStatus(posts, "scheduled"),
    notPosted: countByStatus(posts, "editing"),
  };
}
