// Texts, column widths (without and with the checkbox column) and columns of the posts on a project page
export const PROJECT_POSTS_TABLE = {
  title: "Posts",
  description: "Posts scheduled in the selected period for this project.",
  emptyMessage: "No posts for this project in the selected period.",
  gridClass: "grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]",
  columns: [
    { label: "TITLE" },
    { label: "TO BE POSTED ON" },
    { label: "POSTED ON" },
    { label: "PLATFORMS" },
    { label: "STATUS" },
    { label: "ACTIONS", align: "right" },
  ],
};
