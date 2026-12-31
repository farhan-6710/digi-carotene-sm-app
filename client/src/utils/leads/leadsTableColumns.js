import {
  DEFAULT_LEAD_COLUMNS,
  LEAD_ACTIONS_TRACK,
  LEAD_COLUMN_IDS,
  LEAD_COLUMN_TRACKS,
  LEAD_SELECT_TRACK,
} from "@/constants/leads/leadColumns";

// The same grid for the header and every row: checkbox, chosen columns, star and edit button
export function leadGridStyle(columns) {
  const tracks = [
    LEAD_SELECT_TRACK,
    ...columns.map((column) => LEAD_COLUMN_TRACKS[column]),
    LEAD_ACTIONS_TRACK,
  ];
  return { gridTemplateColumns: tracks.join(" ") };
}

// The columns to show, in table order. Nothing saved means the defaults, and the name is always there
export function toLeadColumnIds(savedColumns = []) {
  const known = savedColumns.filter((id) => LEAD_COLUMN_IDS.includes(id));
  const chosen = known.length ? known : DEFAULT_LEAD_COLUMNS;
  return LEAD_COLUMN_IDS.filter((id) => id === "name" || chosen.includes(id));
}
