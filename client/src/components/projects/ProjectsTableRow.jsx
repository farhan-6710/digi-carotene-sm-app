import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import {
  PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS,
  PROJECTS_DIRECTORY_ROW_GRID_CLASS,
} from "@/constants/projects/projectsDirectory";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusSwitchField";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { SocialPlatformButtons } from "@/components/shared/SocialPlatformButtons";
import { cn } from "@/lib/utils";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function ProjectsTableRow({
  project,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditProject,
}) {
  return (
    <DataTableRow
      to={buildProjectDetailPath(project.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS
          : PROJECTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(project.id)}
          ariaLabel={`Select ${project.project_name}`}
        />
      ) : null}
      <div className="text-sm font-medium text-foreground">
        {project.project_name}
      </div>

      <div className="text-sm text-muted-foreground">
        {project.clients?.client_name ?? "—"}
      </div>

      <div className="text-sm text-muted-foreground">
        {project.team_members?.member_name ?? "—"}
      </div>

      <div
        className="text-sm text-muted-foreground"
        onClick={stopRowClick}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <SocialPlatformButtons socials={project.socials} />
      </div>

      <div className="text-sm text-muted-foreground">
        {project.eta_date || "—"}
      </div>

      <div>
        <ActiveStatusLabel isActive={project.is_active} />
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit project" onClick={() => onEditProject(project)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
