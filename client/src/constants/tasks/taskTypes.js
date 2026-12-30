export const TASK_TYPE_LABELS = {
  design: "Design",
  video_edit: "Video edit",
  copy: "Copy",
  ads: "Ads",
  posting: "Posting",
  report: "Report",
  meeting: "Meeting",
  admin: "Admin",
  other: "Other",
};

export const TASK_TYPE_OPTIONS = Object.entries(TASK_TYPE_LABELS).map(([value, label]) => ({ value, label }));
