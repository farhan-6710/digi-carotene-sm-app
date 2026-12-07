import type { GrowthPlatform } from "@/features/growth-and-analytics/types/types";

// Raw rows returned by the analytics service before aggregation.
export type InteractionTotals = {
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  reposts: number;
  views: number;
};

export type InstagramDbMediaType = "REEL" | "IMAGE" | "CAROUSEL" | "VIDEO";

export type InstagramProfile = {
  id: string;
  instagramId: string;
  username: string;
  followersCount: number;
  organicAccountId: string | null;
};

export type PastPostMetric = {
  id: string;
  accountId: string;
  postId: string;
  caption: string;
  mediaType: InstagramDbMediaType;
  createdAt: string;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  reposts: number;
  postThumbnail: string | null;
};

export type GrowthPostDetailView = {
  post: PastPostMetric;
  accountUsername: string;
  mediaTypeLabel: ContentPostRow["mediaType"];
  engagementRate: number;
  previousPostId: string | null;
  nextPostId: string | null;
};

export type DailyMetricRow = {
  accountId: string;
  accountName: string;
  platform: GrowthPlatform;
  date: string;
  followers: number;
  newFollowers: number;
  reach: number;
  impressions: number;
  engagement: number;
  likes: number;
  comments: number;
  shares: number;
  reposts: number;
  saves: number;
  clicks: number;
};

export type PostRow = {
  id: string;
  caption: string;
  mediaType: ContentPostRow["mediaType"];
  reach: number;
  views: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  reposts: number;
  engagementRate: number;
  postedAt: string;
  postThumbnail: string | null;
};

export type ContentPostRow = {
  id: string;
  caption: string;
  mediaType: "Reel" | "Image" | "Carousel" | "Story" | "Post";
  reach: number;
  views: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  reposts: number;
  engagementRate: number;
  postThumbnail: string | null;
  /** When false, table shows caption text without a detail link (Facebook live rows). */
  linkToDetail?: boolean;
};
