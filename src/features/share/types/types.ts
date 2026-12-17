import type { Post } from "@/features/posts-management/types/types";
import type {
  ProductionPlan,
  ProductionPlanContent,
} from "@/features/production-planner/types/types";
import type { ProjectListItem } from "@/features/sm-projects/types/types";

export type SharedProjectView = {
  project: ProjectListItem;
  posts: Post[];
};

export type SharedPlanView = {
  plan: ProductionPlan;
  contents: ProductionPlanContent[];
};

export type ShareLinkButtonProps = {
  canShare: boolean;
  onCopy: () => Promise<void>;
};
