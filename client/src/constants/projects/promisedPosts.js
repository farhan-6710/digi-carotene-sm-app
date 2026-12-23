// The promised posts of a social media project: the type of the post, the column of the project with the number for one
// month, the field in the form, and the name on the screen
export const PROMISED_POST_TYPES = [
  { type: "single_post", column: "committed_single_posts", field: "committedSinglePosts", label: "Single posts", one: "single post" },
  { type: "carousel", column: "committed_carousels", field: "committedCarousels", label: "Carousels", one: "carousel" },
  { type: "reel", column: "committed_reels", field: "committedReels", label: "Reels", one: "reel" },
  { type: "story", column: "committed_stories", field: "committedStories", label: "Stories", one: "story" },
  { type: "video", column: "committed_videos", field: "committedVideos", label: "Videos", one: "video" },
];

export const PROMISED_POSTS_GRID_CLASS =
  "grid-cols-[minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(9.5rem,1.1fr)_repeat(5,minmax(0,0.65fr))]";

export const PROMISED_POSTS_COLUMNS = [
  { label: "Project" },
  { label: "This month" },
  { label: "On track?" },
  ...PROMISED_POST_TYPES.map(({ label }) => ({ label, align: "right" })),
];
