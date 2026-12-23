export const CAMPAIGNS_TABLE_GRID_CLASS =
  "grid-cols-[minmax(0,1.7fr)_minmax(0,0.7fr)_minmax(0,0.75fr)_minmax(0,0.75fr)_minmax(0,1.1fr)_minmax(0,1.1fr)]";

// The filters of the campaigns. "all" is the default
export const ALL = "all";
export const CAMPAIGN_STATUS_OPTIONS = [
  { value: ALL, label: "All" },
  { value: "Active", label: "Active" },
  { value: "Paused", label: "Paused" },
  { value: "Completed", label: "Completed" },
];
export const CAMPAIGN_RESULT_OPTIONS = [
  { value: ALL, label: "All" },
  { value: "on_track", label: "On track" },
  { value: "below", label: "A bit behind" },
  { value: "off_track", label: "Far behind" },
  { value: "not_enough_data", label: "Not enough data" },
];

// Placement can't be combined: picking it clears age and gender, and the other way round
export const BREAKDOWN_OPTIONS = [
  { value: "age", label: "Age" },
  { value: "gender", label: "Gender" },
  { value: "placement", label: "Placement", exclusive: true },
];
