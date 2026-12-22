export function buildProjectCommitmentRows(projects, buildDetailPath) {
  return projects
    .map((project) => {
      const committedSinglePosts = project.committed_single_posts ?? 0;
      const committedCarousels = project.committed_carousels ?? 0;
      const committedReels = project.committed_reels ?? 0;
      const committedStories = project.committed_stories ?? 0;
      const committedVideos = project.committed_videos ?? 0;
      return {
        id: project.id,
        projectName: project.project_name,
        clientName: project.clients?.client_name ?? null,
        detailPath: buildDetailPath(project.id),
        committedSinglePosts,
        committedCarousels,
        committedReels,
        committedStories,
        committedVideos,
        total:
          committedSinglePosts +
          committedCarousels +
          committedReels +
          committedStories +
          committedVideos,
      };
    })
    .sort((a, b) => {
      if (b.total !== a.total) return b.total - a.total;
      return a.projectName.localeCompare(b.projectName);
    });
}
