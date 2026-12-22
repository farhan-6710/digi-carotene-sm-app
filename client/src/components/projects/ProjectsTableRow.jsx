import { buildProjectDetailPath } from "@/constants/routes/projectsRoutes";
import { PROJECTS_TABLE } from "@/constants/projects/projectsTable";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusSwitchField";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { SocialPlatformButtons } from "@/components/shared/SocialPlatformButtons";
import { cn } from "@/lib/utils";
import { RowEditButton } from "@/components/shared/RowEditButton";

// One social media project in the list
export function ProjectsTableRow({
  project,
  canEdit,
  canDelete,
  selected,
  onToggleSelect,
  onEditProject,
}) {
  return (
    <DataTableRow
      to={buildProjectDetailPath(project.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete ? PROJECTS_TABLE.bulkGridClass : PROJECTS_TABLE.gridClass,
      )}
    >
      {canDelete ? (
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
