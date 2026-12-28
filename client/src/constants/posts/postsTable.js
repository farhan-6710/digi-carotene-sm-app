// Column widths (without and with the check boxes) and columns of every list of posts in this area
export const POSTS_TABLE = {
  gridClass: "grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.1fr)]",
  bulkGridClass: "grid-cols-[1.25rem_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.1fr)]",
  columns: [{ label: "Post" }, { label: "Planned date" }, { label: "Status" }],
};

// The texts of the lists of all dates
export const WAITING_POSTS_TEXTS = {
  late: {
    title: "Late posts",
    description: "The planned time is over and they are not posted yet. The oldest first.",
    emptyMessage: "Nothing is late.",
  },
  changes: {
    title: "Changes to make",
    description: "Make the changes, then send the post for approval again. The oldest first.",
    emptyMessage: "No changes to make.",
  },
};
