export const projectProfileStatItems = [
  { label: "Total posts", getValue: (stats) => stats.total },
  {
    label: "Posted",
    getValue: (stats) => stats.posted,
    valueClassName: "text-status-done",
  },
  {
    label: "Scheduled",
    getValue: (stats) => stats.scheduled,
    valueClassName: "text-status-scheduled",
  },
  {
    label: "Editing",
    getValue: (stats) => stats.notPosted,
    valueClassName: "text-status-editing",
  },
];
