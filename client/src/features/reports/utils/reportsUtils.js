import { comparePostTimes } from "@/features/posts-management/utils/postTimeUtils";

function countByStatus(posts, status) {
  return posts.filter((post) => post.status === status).length;
}

export function buildClientReportSummaries(posts) {
  const postsByClient = new Map();

  for (const post of posts) {
    const clientName = post.client_name ?? "Unknown client";
    const clientPosts = postsByClient.get(clientName) ?? [];
    clientPosts.push(post);
    postsByClient.set(clientName, clientPosts);
  }

  const summaries = Array.from(postsByClient.entries()).map(
    ([clientName, clientPosts]) => {
      const postedCount = countByStatus(clientPosts, "posted");
      const scheduledCount = countByStatus(clientPosts, "scheduled");
      const clientTotalPosts = clientPosts.length;
      // Everything still in the workflow (editing, approval, changes...).
      const inProgressCount = clientTotalPosts - postedCount - scheduledCount;

      const rows = clientPosts
        .slice()
        .sort((a, b) => {
          const dateCompare = a.to_be_posted_date.localeCompare(b.to_be_posted_date);
          if (dateCompare !== 0) {
            return dateCompare;
          }

          return comparePostTimes(a.to_be_posted_time, b.to_be_posted_time);
        })
        .map((post) => ({
          id: post.id,
          clientName: post.client_name ?? clientName,
          toBePostedDate: post.to_be_posted_date,
          toBePostedTime: post.to_be_posted_time,
          status: post.status,
          postedDate: post.posted_date,
          postedTime: post.posted_time,
          clientTotalPosts,
          clientPostedCount: postedCount,
        }));

      return {
        clientName,
        totalPosts: clientTotalPosts,
        postedCount,
        scheduledCount,
        inProgressCount,
        posts: rows,
      };
    },
  );

  return summaries.sort((a, b) => {
    if (b.postedCount !== a.postedCount) {
      return b.postedCount - a.postedCount;
    }

    if (b.totalPosts !== a.totalPosts) {
      return b.totalPosts - a.totalPosts;
    }

    return a.clientName.localeCompare(b.clientName);
  });
}

export function flattenReportRows(summaries) {
  return summaries.flatMap((summary) => summary.posts);
}

export function buildReportStatsFromSummaries(summaries) {
  return summaries.reduce(
    (acc, summary) => ({
      clients: acc.clients + 1,
      totalPosts: acc.totalPosts + summary.totalPosts,
      posted: acc.posted + summary.postedCount,
      scheduled: acc.scheduled + summary.scheduledCount,
      inProgress: acc.inProgress + summary.inProgressCount,
    }),
    {
      clients: 0,
      totalPosts: 0,
      posted: 0,
      scheduled: 0,
      inProgress: 0,
    },
  );
}
