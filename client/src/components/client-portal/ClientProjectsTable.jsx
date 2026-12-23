import { DataTable } from "@/components/shared/DataTable";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { SocialProfileLinks } from "@/components/shared/SocialProfileLinks";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { CLIENT_PROJECTS_TABLE } from "@/constants/client-portal/projectsTable";
import { cn } from "@/lib/utils";
import { projectKindLabel } from "@/utils/projects/projectKindUtils";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// The projects of the client, all three kinds. A click opens the project
export function ClientProjectsTable({ projects, isLoading, emptyPicture, emptyMessage, filters }) {
  return (
    <DataTable
      title="Projects"
      count={isLoading ? undefined : projects.length}
      gridClass={CLIENT_PROJECTS_TABLE.gridClass}
      columns={CLIENT_PROJECTS_TABLE.columns}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={projects.length === 0}
      actions={filters}
    >
      {projects.map((project) => (
        <DataTableRow
          key={`${project.project_kind}-${project.id}`}
          to={project.detailPath}
          className={cn("grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5", CLIENT_PROJECTS_TABLE.gridClass)}
        >
          <p className="font-semibold wrap-anywhere">{project.project_name}</p>
          <p>{projectKindLabel(project.project_kind)}</p>
          <p>{project.manager_name ?? <EmptyCell />}</p>
          {project.project_kind === "sm" ? (
            <div onClick={stopRowClick} onKeyDown={(event) => event.stopPropagation()}>
              <SocialProfileLinks socials={project.socials} />
            </div>
          ) : (
            <div>
              <EmptyCell />
            </div>
          )}
          <div>
            <StatusLabel label={project.status_label} isOn={project.status_label === "Active"} />
          </div>
        </DataTableRow>
      ))}
    </DataTable>
  );
}
