import {
  statusLabels,
  statusOptions,
} from "@/features/posts-management/constants/postsManagement";

export const POST_STATUS_SELECT_ALL = "all";

export const POST_STATUS_SELECT_OPTIONS = [
  POST_STATUS_SELECT_ALL,
  ...statusOptions,
];

export const POST_STATUS_SELECT_LABELS = {
  all: "All Posts",
  ...statusLabels,
};
