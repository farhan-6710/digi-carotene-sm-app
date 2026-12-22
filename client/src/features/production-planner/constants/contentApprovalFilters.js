export const CONTENT_APPROVAL_FILTERS = [
  "all",
  "both_approved",
  "manager_approved_only",
  "shoot_approved_only",
  "manager_approved",
  "shoot_approved",
  "client_approved",
  "pending",
  "rejected",
];

export const CONTENT_APPROVAL_FILTER_LABELS = {
  all: "All content",
  both_approved: "All approved",
  manager_approved_only: "Only Manager/Admin approved",
  shoot_approved_only: "Only Shoot Incharge approved",
  manager_approved: "Manager/Admin approved",
  shoot_approved: "Shoot Incharge approved",
  client_approved: "Client approved",
  pending: "Pending approval",
  rejected: "Rejected",
};

export const DEFAULT_CONTENT_APPROVAL_FILTER = "all";
