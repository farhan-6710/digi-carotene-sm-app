// The networks a post can go to
export const POST_PLATFORMS = [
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
  single_post: "Single post",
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
