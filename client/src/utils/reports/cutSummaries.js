// The posts from start to end, counted through all clients. A client keeps its numbers, and is left out without posts here
export function cutSummaries(summaries, start, end) {
  let before = 0;
  return summaries.flatMap((summary) => {
    const posts = summary.posts.slice(Math.max(0, start - before), Math.max(0, end - before));
    before += summary.posts.length;
    return posts.length > 0 ? [{ ...summary, posts }] : [];
  });
}
