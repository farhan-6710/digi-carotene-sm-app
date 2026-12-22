export const POST_APPROVAL_REQUEST_STATUSES = [
  "pending",
  "approved",
  "rejected",
];

export const POST_APPROVALS_UPDATED_EVENT = "post-approvals-updated";

export const postApprovalsDirectoryConfig = {
  title: "Approvals",
  description:
    "Backdated posts from SM executives waiting for approve or reject.",
  gridClass:
    "grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,0.8fr)_5rem]",
  columns: [
    { label: "POST" },
    { label: "PROJECT" },
    { label: "TO BE POSTED" },
    { label: "REQUESTED" },
    { label: "ACTIONS", align: "right" },
  ],
  emptyMessage: "No pending approval requests.",
};

export const REVIEWER_ACCESS_RELOAD_EVENTS = [POST_APPROVALS_UPDATED_EVENT];
