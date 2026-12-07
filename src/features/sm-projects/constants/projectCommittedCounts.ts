import type { ProjectCommittedCounts } from "@/features/sm-projects/types/projectForm";

/** Committed-count fields in validation order, with the label used in errors. */
export const PROJECT_COMMITTED_COUNT_FIELDS: ReadonlyArray<[keyof ProjectCommittedCounts, string]> = [
  ["committedSinglePosts", "Committed single posts"],
  ["committedCarousels", "Committed carousels"],
  ["committedReels", "Committed reels"],
  ["committedStories", "Committed stories"],
  ["committedVideos", "Committed videos"],
];
