import {
  DEV_PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS,
  DEV_PROJECTS_DIRECTORY_ROW_GRID_CLASS,
} from "@/constants/projects/devProjectsDirectory";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { buildDevProjectDetailPath } from "@/constants/routes/devProjectsRoutes";
import { DEV_PROJECT_STATUS_LABELS } from "@/constants/projects/devProjectStatus";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusSwitchField";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { cn } from "@/lib/utils";
import { toExternalUrl } from "@/utils/shared/externalUrl";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function DevProjectsTableRow({
  project,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditProject,
}) {
  return (
    <DataTableRow
      to={buildDevProjectDetailPath(project.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? DEV_PROJECTS_DIRECTORY_BULK_ROW_GRID_CLASS
          : DEV_PROJECTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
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

      <div
        className="min-w-0 text-sm text-muted-foreground"
        onClick={stopRowClick}
        onKeyDown={(event) => event.stopPropagation()}
      >
        {project.production_url?.trim() ? (
          <a
            href={toExternalUrl(project.production_url)}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-primary hover:underline"
            title={project.production_url}
          >
            {project.production_url.replace(/^https?:\/\//, "")}
          </a>
        ) : (
          "—"
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {project.eta_date || "—"}
      </div>

      <div>
        <ActiveStatusLabel
          label={DEV_PROJECT_STATUS_LABELS[project.status]}
        />
      </div>

      <div className="flex justify-end">
        {canEdit ? (
          <RowEditButton label="Edit project" onClick={() => onEditProject(project)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
