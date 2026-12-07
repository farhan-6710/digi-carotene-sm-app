import type { ProjectSocials, ProjectKind } from "@/features/sm-projects/types/types";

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
