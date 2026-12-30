// The chosen period in the address of the social media pages, such as ?period=last_month
export const PERIOD_PARAM = "period";

// Posts and ads are loaded for this many days, with the day of the update. Facebook gives as many.
// Before that there may be nothing to compare with
export const STORED_DAYS = 90;

// A chart shows days up to this many of them, then weeks
export const MAX_CHART_DAYS = 45;

// What the chart of the overview can show. The first one shows when the page opens
export const INSTAGRAM_CHART_NUMBERS = [
  { value: "newFollowers", label: "New followers" },
  { value: "reach", label: "Reach" },
  { value: "interactions", label: "Interactions" },
  { value: "views", label: "Views" },
  { value: "likes", label: "Likes" },
  { value: "comments", label: "Comments" },
  { value: "saves", label: "Saves" },
  { value: "shares", label: "Shares" },
  { value: "reposts", label: "Reposts" },
];

export const FACEBOOK_CHART_NUMBERS = [
  { value: "newFollowers", label: "New followers" },
  { value: "views", label: "Views" },
  { value: "interactions", label: "Interactions" },
];
