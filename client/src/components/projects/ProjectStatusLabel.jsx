import { StatusLabel } from "@/components/shared/StatusLabel";
import { PROJECT_STATUS_LABELS } from "@/constants/projects/projectStatus";
import { getProjectStatus } from "@/utils/projects/projectStatus";

// "Active", "Inactive" or "Completed", for a project of any kind
export function ProjectStatusLabel({ project }) {
  const status = getProjectStatus(project);
  return <StatusLabel label={PROJECT_STATUS_LABELS[status]} isOn={status === "active"} />;
}
