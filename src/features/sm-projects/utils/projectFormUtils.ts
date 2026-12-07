import type {
  Project,
  ProjectListItem,
  ProjectSocials,
} from "@/features/sm-projects/types/types";
import type { ProjectFormValues } from "@/features/sm-projects/types/projectForm";
import { parseProjectCommittedCounts } from "@/features/sm-projects/utils/projectCommittedCounts";
import { validateBaseProjectForm } from "@/features/sm-projects/utils/projectDialogUtils";

export const emptyProjectFormValues = (): ProjectFormValues => ({
  projectName: "",
  clientId: "",
  managerId: "",
  teamMemberIds: [],
  facebook: "",
  instagram: "",
  linkedin: "",
  youtube: "",
  google: "",
  startDate: "",
  etaDate: "",
  committedSinglePosts: "0",
  committedCarousels: "0",
  committedReels: "0",
  committedStories: "0",
  committedVideos: "0",
  isActive: true,
});

export function projectToFormValues(project: ProjectListItem): ProjectFormValues {
  return {
    projectName: project.project_name,
    clientId: project.client_id,
    managerId: project.manager_id,
    teamMemberIds: project.team_member_ids ?? [],
    facebook: project.socials?.facebook ?? "",
    instagram: project.socials?.instagram ?? "",
    linkedin: project.socials?.linkedin ?? "",
    youtube: project.socials?.youtube ?? "",
    google: project.socials?.google ?? "",
    startDate: project.start_date ?? "",
    etaDate: project.eta_date ?? "",
    committedSinglePosts: String(project.committed_single_posts ?? 0),
    committedCarousels: String(project.committed_carousels ?? 0),
    committedReels: String(project.committed_reels ?? 0),
    committedStories: String(project.committed_stories ?? 0),
    committedVideos: String(project.committed_videos ?? 0),
    isActive: project.is_active ?? true,
  };
}

export function formValuesToSocials(values: ProjectFormValues): ProjectSocials {
  return {
    facebook: values.facebook.trim() || undefined,
    instagram: values.instagram.trim() || undefined,
    linkedin: values.linkedin.trim() || undefined,
    youtube: values.youtube.trim() || undefined,
    google: values.google.trim() || undefined,
  };
}

export function validateProjectForm(values: ProjectFormValues): string | null {
  const baseError = validateBaseProjectForm(values);
  if (baseError) {
    return baseError;
  }

  const counts = parseProjectCommittedCounts(values);
  if (!counts.ok) {
    return counts.error;
  }

  return null;
}

export function getProjectDisplayLabel(project: Pick<Project, "project_name"> & {
  clients?: Project["clients"];
}): string {
  const clientName = project.clients?.client_name;
  return clientName
    ? `${project.project_name} (${clientName})`
    : project.project_name;
}
