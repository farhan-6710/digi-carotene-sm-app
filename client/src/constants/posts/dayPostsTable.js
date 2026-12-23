// Texts, column widths (without and with the checkbox column) and columns of the posts of one day
export const DAY_POSTS_TABLE = {
  title: "Scheduled posts",
  description: "All posts scheduled for this day, ordered by time.",
  emptyMessage: "No posts scheduled for this day yet.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]",
  bulkGridClass: "grid-cols-[minmax(2.5rem,2.5rem)_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_minmax(0,0.5fr)]",
  columns: [
    { label: "Project" },
    { label: "Title" },
    { label: "Time" },
    { label: "Platforms" },
    { label: "Status" },
    { label: "Actions", align: "right" },
  ],
};
