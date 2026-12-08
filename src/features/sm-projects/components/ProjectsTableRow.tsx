
import { buildProjectDetailPath } from "@/features/sm-projects/constants/routes";
import {
  PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS,
  PROJECTS_DIRECTORY_ROW_GRID_CLASS,
} from "@/features/sm-projects/constants/projectsDirectory";
import type { ProjectsTableRowProps } from "@/features/sm-projects/types/components";
import { ActiveStatusLabel } from "@/shared/components/ActiveStatusSwitchField";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { stopDirectoryRowNav } from "@/shared/utils/directoryTableRow";
import { SocialPlatformButtons } from "@/shared/components/SocialPlatformButtons";
import { cn } from "@/shared/lib/utils";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";

export function ProjectsTableRow({
  project,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditProject,
}: ProjectsTableRowProps) {
  return (
    <DirectoryTableRow
      to={buildProjectDetailPath(project.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS
          : PROJECTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <DirectoryBulkCheckbox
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
        onClick={stopDirectoryRowNav}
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
          <DirectoryRowEditButton label="Edit project" onClick={() => onEditProject(project)} />
        ) : null}
      </div>
    </DirectoryTableRow>
  );
}
