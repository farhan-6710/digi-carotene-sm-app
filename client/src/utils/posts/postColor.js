import { isPostLate } from "@/utils/dashboard/isPostLate";

export const LATE_COLOR = "var(--destructive)";

const mix = (color, percent) => `color-mix(in srgb, var(${color}) ${percent}%, var(--card))`;

// The colour of each status in the calendar and the reports: orange still needs work, teal is ready.
// The stronger the teal, the closer the post is to posted
export const POST_COLORS = {
  editing: "var(--chart-2)",
  sent_for_approval: mix("--chart-2", 70),
  changes_suggested: mix("--chart-2", 45),
  approved: mix("--chart-1", 40),
  scheduled: mix("--chart-1", 65),
  posted: "var(--chart-1)",
};

// The colour of a post in the calendar: red when it is late, else that of its status
export const getPostColor = (post) => (isPostLate(post) ? LATE_COLOR : POST_COLORS[post.status]);
