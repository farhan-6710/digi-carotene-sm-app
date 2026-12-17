export const PROJECT_COMMITMENTS_PATH =
  "/team-portal/project-commitments";

export const PROJECT_COMMITMENTS_DASHBOARD_LIMIT = 10;

export const PROJECT_COMMIT_FIELDS = [
  { field: "committedSinglePosts", label: "Committed single posts" },
  { field: "committedCarousels", label: "Committed carousels" },
  { field: "committedReels", label: "Committed reels" },
  { field: "committedStories", label: "Committed stories" },
  { field: "committedVideos", label: "Committed videos" },
] as const;
