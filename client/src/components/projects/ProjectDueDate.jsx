import { format } from "date-fns";

import { EmptyCell } from "@/components/shared/EmptyCell";
import { getProjectStatus } from "@/utils/projects/projectStatus";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The day a project is due. Red with "late" when that day is over and the project still runs
export function ProjectDueDate({ project }) {
  if (!project.eta_date) return <EmptyCell />;

  const day = format(parseUrlDateParam(project.eta_date), "MMM d, yyyy");
  const isLate = getProjectStatus(project) === "active" && project.eta_date < serializeUrlDate(new Date());
  return isLate ? <span className="font-medium text-destructive">{day}, late</span> : day;
}
