export type StatusKey =
  | "editing"
  | "sent_for_approval"
  | "changes_suggested"
  | "approved"
  | "scheduled"
  | "posted";

export type PostType =
  | "single_post"
  | "carousel"
  | "reel"
  | "story"
  | "video";

export type PostLinks = {
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  google?: string;
};

export type Post = {
  id: string;
  project_id: string;
  project_name?: string;
  client_name?: string;
  post_title: string | null;
  post_type: PostType;
  socials: string[] | null;
  post_links: PostLinks | null;
  to_be_posted_date: string;
  to_be_posted_time: string;
  posted_date: string | null;
  posted_time: string | null;
  status: StatusKey;
  /** Copied from production plan content when moved to the calendar. */
  content_pillar: string | null;
  context_description: string | null;
  script: string | null;
  reference_link: string | null;
  shoot_date: string | null;
  shoot_notes: string | null;
  source_production_plan_item_id: string | null;
  created_at: string;
};

export type PostDateTimeValue = {
  year: number;
  month: number;
  day: number;
  time: string;
};
