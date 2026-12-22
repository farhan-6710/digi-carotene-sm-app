import {
  CLIENT_PROJECTS_ROW_GRID_CLASS,
  clientProjectsDirectoryConfig,
} from "@/constants/client-portal/projectsDirectory";
import { projectKindLabel } from "@/utils/projects/projectKindUtils";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusSwitchField";
import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { SocialPlatformButtons } from "@/components/shared/SocialPlatformButtons";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { cn } from "@/lib/utils";

export function ClientProjectsTable({
  projects,
  isLoading,
  searchQuery,
  onSearchQueryChange,
}) {
  return (
    <DataTable
      title={clientProjectsDirectoryConfig.title}
      description={clientProjectsDirectoryConfig.description}
      gridClass={clientProjectsDirectoryConfig.gridClass}
      columns={clientProjectsDirectoryConfig.columns}
      emptyMessage={
        searchQuery.trim()
          ? "No projects match that search."
          : clientProjectsDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      isEmpty={projects.length === 0}
      headerAside={
        <TableFilters
          title="Project filters"
          search={
            <TableSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search projects"
              disabled={isLoading}
            />
          }
        />
      }
    >
      {projects.map((project) => (
        <DataTableRow
          key={`${project.project_kind}-${project.id}`}
          to={project.detailPath}
          className={cn(
            "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
            CLIENT_PROJECTS_ROW_GRID_CLASS,
          )}
        >
          <p className="text-sm font-medium text-foreground">
            {project.project_name}
          </p>
          <p className="text-sm text-muted-foreground">
            {projectKindLabel(project.project_kind)}
          </p>
          <p className="text-sm text-muted-foreground">
            {project.manager_name ?? "—"}
          </p>
          {project.project_kind === "sm" ? (
            <div
              onClick={stopRowClick}
              onKeyDown={(event) => event.stopPropagation()}
            >
              <SocialPlatformButtons socials={project.socials} />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">—</p>
          )}
          <ActiveStatusLabel label={project.status_label} />
        </DataTableRow>
      ))}
    </DataTable>
  );
}
