import { comparePostTimes } from "@/utils/posts/postTimeUtils";

const countByStatus = (posts, status) => posts.filter((post) => post.status === status).length;

const compareByPlannedTime = (a, b) =>
  a.to_be_posted_date.localeCompare(b.to_be_posted_date) || comparePostTimes(a.to_be_posted_time, b.to_be_posted_time);

function buildClientSummary(clientName, posts) {
  const postedCount = countByStatus(posts, "posted");
  const scheduledCount = countByStatus(posts, "scheduled");

  return {
    clientName,
    totalPosts: posts.length,
    postedCount,
    scheduledCount,
    // Everything still in the workflow (editing, approval, changes...)
    inProgressCount: posts.length - postedCount - scheduledCount,
    posts: [...posts].sort(compareByPlannedTime),
  };
}

// The posts per client. Clients with the most posted come first, then those with the most posts, then by name
export function buildClientReportSummaries(posts) {
  const postsByClient = new Map();
  for (const post of posts) {
    const clientName = post.client_name ?? "Unknown client";
    if (!postsByClient.has(clientName)) postsByClient.set(clientName, []);
    postsByClient.get(clientName).push(post);
  }

  return [...postsByClient]
    .map(([clientName, clientPosts]) => buildClientSummary(clientName, clientPosts))
    .sort(
      (a, b) =>
        b.postedCount - a.postedCount || b.totalPosts - a.totalPosts || a.clientName.localeCompare(b.clientName),
    );
}

export function buildReportStatsFromSummaries(summaries) {
  const sum = (field) => summaries.reduce((total, summary) => total + summary[field], 0);

  return {
    clients: summaries.length,
    totalPosts: sum("totalPosts"),
    posted: sum("postedCount"),
    scheduled: sum("scheduledCount"),
    inProgress: sum("inProgressCount"),
  };
}
