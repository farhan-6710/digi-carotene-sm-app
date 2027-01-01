import { EmptyCell } from "@/components/shared/EmptyCell";
import { getProjectStatus } from "@/utils/projects/projectStatus";
import { formatDate } from "@/utils/shared/formatDate";
import { toIsoDay } from "@/utils/shared/isoDay";

// The day a project is due. Red with "late" when that day is over and the project still runs
export function ProjectDueDate({ project }) {
  if (!project.eta_date) return <EmptyCell />;

  const day = formatDate(project.eta_date);
  const isLate = getProjectStatus(project) === "active" && project.eta_date < toIsoDay(new Date());
  return isLate ? <span className="font-semibold text-destructive">{day}, late</span> : day;
}
