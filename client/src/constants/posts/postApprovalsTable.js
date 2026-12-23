// Texts, column widths and columns of the posts that wait for approval
export const POST_APPROVALS_TABLE = {
  title: "Approvals",
  description: "Backdated posts from SM executives waiting for approve or reject.",
  emptyMessage: "No pending approval requests.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "Post" },
    { label: "Project" },
    { label: "To be posted" },
    { label: "Requested" },
    { label: "Actions", align: "right" },
  ],
};
