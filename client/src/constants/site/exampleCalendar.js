// The same colours as in the calendar of the portal
const POSTED = "bg-(--chart-1)";
const SCHEDULED = "bg-(--chart-1)/65";
const EDITING = "bg-(--chart-2)";

// The colour of the post on a day, in the example calendar of the home page
export const EXAMPLE_POSTS = {
  2: POSTED, 4: POSTED, 6: POSTED, 9: POSTED, 11: POSTED, 13: POSTED,
  17: SCHEDULED, 19: SCHEDULED, 21: SCHEDULED, 24: EDITING, 26: EDITING,
};

export const EXAMPLE_LEGEND = [
  { label: "Posted", dotClass: POSTED },
  { label: "Scheduled", dotClass: SCHEDULED },
  { label: "In editing", dotClass: EDITING },
];

export const EXAMPLE_POST = { day: 19, title: "Behind the scenes", details: "Reel · Instagram · 6:00 PM" };
