

export const TASK_TYPES = ["design", "video_edit", "copy", "ads", "posting", "report", "meeting", "admin", "other"] as const;

export const TASK_TYPE_LABELS: Record<(typeof TASK_TYPES)[number], string> = {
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

export const TASK_TYPE_OPTIONS = TASK_TYPES.map((type) => ({ value: type, label: TASK_TYPE_LABELS[type] }));
