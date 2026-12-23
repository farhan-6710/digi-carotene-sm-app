const COMING_UP_LIMIT = 6;

// What comes next for a client, by date: posts that are not posted yet and the shoots of production plans.
// today: such as "2026-12-31"
export function getComingUp(posts, plans, today) {
  const nextPosts = posts
    .filter((post) => post.status !== "posted" && post.to_be_posted_date >= today)
    .map((post) => ({ id: post.id, kind: "post", date: post.to_be_posted_date, post }));
  const nextShoots = plans
    .filter((plan) => plan.shoot_date >= today)
    .map((plan) => ({ id: plan.id, kind: "shoot", date: plan.shoot_date, plan }));

  return [...nextPosts, ...nextShoots].sort((a, b) => a.date.localeCompare(b.date)).slice(0, COMING_UP_LIMIT);
}

// How many posts should be out by now, but are not
export function countLatePosts(posts, today) {
  return posts.filter((post) => post.status !== "posted" && post.to_be_posted_date < today).length;
}
