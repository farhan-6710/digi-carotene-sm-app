export const SOCIAL_PLATFORMS = [
  "Instagram",
  "Facebook",
  "LinkedIn",
  "YouTube",
  "Google",
];

export const POST_TYPES = [
  "single_post",
  "carousel",
  "reel",
  "story",
  "video",
];

export const DEFAULT_POST_TYPE = "single_post";

export const postTypeLabels = {
  single_post: "Single Post",
  carousel: "Carousel",
  reel: "Reel",
  story: "Story",
  video: "Video",
};

export const statusOptions = [
  "editing",
  "sent_for_approval",
  "changes_suggested",
  "approved",
  "scheduled",
  "posted",
];

export const DEFAULT_POST_STATUS = "editing";

export const statusLabels = {
  editing: "Editing",
  sent_for_approval: "Sent for approval",
  changes_suggested: "Changes suggested",
  approved: "Approved",
  scheduled: "Scheduled",
  posted: "Posted",
};

export const statusColors = {
  editing: "bg-status-editing",
  sent_for_approval: "bg-status-sent-for-approval",
  changes_suggested: "bg-status-changes-suggested",
  approved: "bg-status-approved",
  scheduled: "bg-status-scheduled",
  posted: "bg-status-done",
};

export const statusText = {
  editing: "text-status-editing",
  sent_for_approval: "text-status-sent-for-approval",
  changes_suggested: "text-status-changes-suggested",
  approved: "text-status-approved",
  scheduled: "text-status-scheduled",
  posted: "text-status-done",
};
