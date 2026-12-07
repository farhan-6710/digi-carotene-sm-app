import type { PostLinks, PostType, StatusKey } from "@/features/posts-management/types/types";

export type PostDateTimeInput = {
  date: string;
  time: string;
};

export type CreatePostInput = {
  projectId: string;
  postTitle: string | null;
  postType: PostType;
  socials: string[] | null;
  postLinks?: PostLinks | null;
  toBePostedOn: PostDateTimeInput;
  posted: PostDateTimeInput | null;
  status: StatusKey;
  /** Optional — set when creating a post from production plan content. */
  contentPillar?: string | null;
  contextDescription?: string | null;
  script?: string | null;
  referenceLink?: string | null;
  shootDate?: string | null;
  shootNotes?: string | null;
  sourceProductionPlanItemId?: string | null;
};

export type UpdatePostInput = CreatePostInput;
