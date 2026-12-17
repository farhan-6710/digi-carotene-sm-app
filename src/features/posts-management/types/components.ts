import type { Post } from "@/features/posts-management/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { PostContentView } from "@/features/posts-management/utils/postContentViewUtils";
import type { PostStatusSelectId } from "@/features/posts-management/constants/postStatusSelect";
import type { ReactNode } from "react";

export type DayPostsTableProps = {
  posts: Post[];
  projects: ProjectListItem[];
  isLoading: boolean;
  canDelete?: boolean;
  reload?: () => Promise<void>;
  selectedClientIds: string[];
  selectedProjectIds: string[];
  onClientChange: (clientIds: string[]) => void;
  onProjectChange: (projectIds: string[]) => void;
  onOpenPost: (
    post: Post,
  ) => void;
};

export type DayPostsTableRowProps = {
  post: Post;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (postId: string) => void;
  onOpenPost: (
    post: Post,
  ) => void;
};

export type PostDetailSummaryProps = {
  post: Post;
};

export type PostContentDetailsProps = {
  content: PostContentView;
};

export type PostPlatformChipsProps = {
  platforms: string[];
  className?: string;
};

export type PostLinksListProps = {
  links: Array<{ platform: string; href: string }>;
};

export type PostDetailBackButtonProps = {
  fallbackTo: string;
  label: string;
};

export type ClientProjectFiltersProps = {
  projects: ProjectListItem[];
  selectedClientIds: string[];
  selectedProjectIds: string[];
  onClientChange: (clientIds: string[]) => void;
  onProjectChange: (projectIds: string[]) => void;
  className?: string;
};

export type PostStatusSelectProps = {
  value: PostStatusSelectId;
  onChange: (value: PostStatusSelectId) => void;
  disabled?: boolean;
};

export type DetailRowProps = {
  label: string;
  value: ReactNode;
};
