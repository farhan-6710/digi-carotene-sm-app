import { OTHER_PROJECTS_TABLE } from "@/constants/projects/otherProjectsTable";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { buildOtherProjectDetailPath } from "@/constants/routes/otherProjectsRoutes";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { cn } from "@/lib/utils";
import { RowEditButton } from "@/components/shared/RowEditButton";

// One other project in the list
export function OtherProjectsTableRow({
  project,
  canEdit,
  canDelete,
  selected,
  onToggleSelect,
  onEditProject,
}) {
  return (
    <DataTableRow
      to={buildOtherProjectDetailPath(project.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete ? OTHER_PROJECTS_TABLE.bulkGridClass : OTHER_PROJECTS_TABLE.gridClass,
      )}
    >
      {canDelete ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(project.id)}
          ariaLabel={`Select ${project.project_name}`}
        />
      ) : null}
      <div className="min-w-0 text-sm font-medium text-foreground">
        <span className="truncate">{project.project_name}</span>
      </div>

      <div className="min-w-0 text-sm text-muted-foreground">
        <span className="truncate">
          {project.clients?.client_name ?? "—"}
        </span>
      </div>

      <div className="min-w-0 text-sm text-muted-foreground">
        <span className="truncate">
          {project.team_members?.member_name ?? "—"}
        </span>
      </div>

      <div className="text-sm text-muted-foreground">
        {project.start_date || "—"}
      </div>

      <div className="text-sm text-muted-foreground">
        {project.eta_date || "—"}
      </div>

      <div>
        <StatusLabel label={project.is_active ? "Active" : "Inactive"} isOn={project.is_active} />
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit project" onClick={() => onEditProject(project)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
