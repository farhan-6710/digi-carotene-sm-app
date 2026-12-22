import {
  LEAD_ACTIONS_TRACK,
  LEAD_COLUMN_TRACKS,
  LEAD_SELECT_TRACK,
} from "@/features/crm/constants/leadColumns";

/** Same grid for the header and every row: [select] + chosen columns + actions. */
export function leadGridStyle(columns, selectable) {
  const tracks = [
    ...(selectable ? [LEAD_SELECT_TRACK] : []),
    ...columns.map((column) => LEAD_COLUMN_TRACKS[column]),
    LEAD_ACTIONS_TRACK,
  ];
  return { gridTemplateColumns: tracks.join(" ") };
}
