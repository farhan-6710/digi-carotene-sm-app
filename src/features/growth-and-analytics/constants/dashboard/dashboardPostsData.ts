export const DASHBOARD_POSTS_DATA_METRICS = [
  { id: "reach", label: "Reach" },
  { id: "views", label: "Views" },
  { id: "saves", label: "Saves" },
  { id: "shares", label: "Share" },
  { id: "likes", label: "Likes" },
  { id: "comments", label: "Comments" },
  { id: "reposts", label: "Reposts" },
] as const;

export type DashboardPostsDataMetric =
  (typeof DASHBOARD_POSTS_DATA_METRICS)[number]["id"];
