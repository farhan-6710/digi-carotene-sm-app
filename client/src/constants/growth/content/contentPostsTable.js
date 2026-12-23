import { formatCompact, formatPercent } from "@/utils/growth/shared/formatters";

// Track mins match the Ovo header widths (Comments ~75px, Eng. rate ~66px). Below that, the card scrolls instead of
// crushing the caption
export const CONTENT_POSTS_INSTAGRAM_GRID =
  "min-w-[53rem] grid-cols-[minmax(10rem,1.8fr)_minmax(4.5rem,0.5fr)_minmax(4.25rem,0.55fr)_minmax(4.25rem,0.55fr)_minmax(5.25rem,0.72fr)_minmax(4.25rem,0.55fr)_minmax(4.5rem,0.6fr)_minmax(5.25rem,0.75fr)]";

export const CONTENT_POSTS_FACEBOOK_GRID =
  "grid-cols-[minmax(10rem,2.2fr)_minmax(4.5rem,0.55fr)_minmax(5.1rem,0.72fr)_minmax(5.25rem,0.75fr)_minmax(4rem,0.6fr)_minmax(6.5rem,0.95fr)]";

export const instagramPostMetricColumns = [
  { label: "Reach", value: (row) => formatCompact(row.reach) },
  { label: "Likes", value: (row) => formatCompact(row.likes) },
  { label: "Comments", value: (row) => formatCompact(row.comments) },
  { label: "Saves", value: (row) => formatCompact(row.saves) },
  { label: "Shares", value: (row) => formatCompact(row.shares) },
  {
    label: "Eng. rate",
    accent: true,
    value: (row) => formatPercent(row.engagementRate),
  },
];

export const facebookPostMetricColumns = [
  { label: "Reactions", value: (row) => formatCompact(row.likes) },
  { label: "Comments", value: (row) => formatCompact(row.comments) },
  { label: "Shares", value: (row) => formatCompact(row.shares) },
  {
    label: "Interactions",
    accent: true,
    value: (row) => formatCompact(row.engagementRate),
  },
];
