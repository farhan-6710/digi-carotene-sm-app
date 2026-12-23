export const ANALYTICS_BREAKDOWN_GRID_CLASS =
  "grid-cols-[minmax(0,1.6fr)_minmax(0,0.6fr)_minmax(0,0.7fr)_minmax(0,0.7fr)_minmax(0,0.8fr)]";

export function buildAnalyticsBreakdownColumns(nameHeader) {
  return [
    { label: nameHeader },
    { label: "Total", align: "right" },
    { label: "Posted", align: "right" },
    { label: "Scheduled", align: "right" },
    { label: "Not posted", align: "right" },
  ];
}
