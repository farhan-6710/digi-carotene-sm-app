import { formatCompact, formatPercent } from "@/utils/results/shared/formatters";

const compact = (name) => (post) => formatCompact(post[name]);

// The numbers of a post in the list. id is also the order in the address, such as ?sort=reach
export const INSTAGRAM_POST_NUMBERS = [
  { id: "reach", label: "Reach", format: compact("reach") },
  { id: "likes", label: "Likes", format: compact("likes") },
  { id: "comments", label: "Comments", format: compact("comments") },
  { id: "saves", label: "Saves", format: compact("saves") },
  { id: "shares", label: "Shares", format: compact("shares") },
  { id: "engagementRate", label: "Engagement", format: (post) => formatPercent(post.engagementRate) },
];

// Facebook gives no reach for a post, so its engagementRate holds the interactions
export const FACEBOOK_POST_NUMBERS = [
  { id: "likes", label: "Reactions", format: compact("likes") },
  { id: "comments", label: "Comments", format: compact("comments") },
  { id: "shares", label: "Shares", format: compact("shares") },
  { id: "engagementRate", label: "Interactions", format: compact("engagementRate") },
];

// Narrower number columns on a tablet, so the caption keeps its room
export const INSTAGRAM_POSTS_GRID =
  "grid-cols-[minmax(0,1fr)_repeat(5,3.75rem)_4.75rem] gap-x-2 xl:grid-cols-[minmax(0,1fr)_repeat(6,5.25rem)] xl:gap-x-4";
export const FACEBOOK_POSTS_GRID = "grid-cols-[minmax(0,1fr)_repeat(4,6rem)]";

export const FORMAT_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "Reel", label: "Reels" },
  { value: "Image", label: "Images" },
  { value: "Carousel", label: "Carousels" },
];

export const FORMAT_PLURAL = { Reel: "Reels", Image: "Images", Carousel: "Carousels" };
