// Texts, column widths and columns of the posts that wait for approval
export const POST_APPROVALS_TABLE = {
  title: "Approvals",
  description: "Backdated posts from SM executives waiting for approve or reject.",
  emptyMessage: "No pending approval requests.",
  gridClass: "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "POST" },
    { label: "PROJECT" },
    { label: "TO BE POSTED" },
    { label: "REQUESTED" },
    { label: "ACTIONS", align: "right" },
  ],
};
