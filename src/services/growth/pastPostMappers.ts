import type {
  InstagramDbMediaType,
  PastPostMetric,
} from "@/features/growth-and-analytics/types/content";

export type PostRow = {
  id: string;
  account_id: string;
  post_id: string;
  caption: string;
  media_type: InstagramDbMediaType;
  created_at: string;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  reposts: number;
  post_thumbnail: string | null;
};

export function mapPost(row: PostRow): PastPostMetric {
  return {
    id: String(row.id),
    accountId: row.account_id,
    postId: row.post_id,
    caption: row.caption,
    mediaType: row.media_type,
    createdAt: row.created_at,
    reach: row.reach,
    impressions: row.impressions,
    likes: row.likes,
    comments: row.comments,
    saves: row.saves,
    shares: row.shares,
    reposts: row.reposts ?? 0,
    postThumbnail: row.post_thumbnail ?? null,
  };
}

export type PastPostInsert = {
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
