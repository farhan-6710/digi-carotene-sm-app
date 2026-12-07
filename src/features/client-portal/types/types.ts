import type { ProductionPlan } from "@/features/production-planner/types/types";
import type { Post } from "@/features/posts-management/types/types";
import type { OtherProjectListItem } from "@/features/other-projects/types/types";
import type { DevProjectListItem } from "@/features/dev-projects/types/types";
import type { ProjectListItem, ProjectSocials, ProjectKind } from "@/features/sm-projects/types/types";
import type { Client } from "@/features/clients-management/types/types";

export type ClientPortalProjectRow = {
  id: string;
  project_name: string;
  project_kind: ProjectKind;
  manager_name: string | null;
  is_active: boolean;
  status_label: string;
  socials: ProjectSocials | null;
  detailPath: string;
};

export type ClientPortalData = {
  client: Client | null;
  projects: ProjectListItem[];
  devProjects: DevProjectListItem[];
  otherProjects: OtherProjectListItem[];
  posts: Post[];
  productionPlans: ProductionPlan[];
};
