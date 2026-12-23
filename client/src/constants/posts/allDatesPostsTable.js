// Column widths, columns and texts of the late posts and of those with changes to make
export const ALL_DATES_POSTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,0.9fr)_minmax(0,1fr)]",
  columns: [{ label: "Title" }, { label: "Project" }, { label: "Planned for" }, { label: "Status" }],
  texts: {
    late: {
      title: "Late posts",
      description: "Not posted at the planned time, the oldest first.",
      emptyMessage: "No late posts.",
    },
    changes: {
      title: "Changes to make",
      description: "Posts with suggested changes, the oldest first.",
      emptyMessage: "No posts with changes to make.",
    },
  },
};
