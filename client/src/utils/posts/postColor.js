import { isPostLate } from "@/utils/dashboard/isPostLate";

export const LATE_COLOR = "var(--destructive)";

// The colour of each status in the calendar
export const POST_COLORS = {
  editing: "var(--status-editing)",
  sent_for_approval: "var(--status-sent-for-approval)",
  changes_suggested: "var(--status-changes-suggested)",
  approved: "var(--status-approved)",
  scheduled: "var(--status-scheduled)",
  posted: "var(--status-done)",
};

// The colour of a post in the calendar: red when it is late, else that of its status
export const getPostColor = (post) => (isPostLate(post) ? LATE_COLOR : POST_COLORS[post.status]);
