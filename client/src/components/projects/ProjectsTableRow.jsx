import { DataTableRow } from "@/components/shared/DataTableRow";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { ProjectDueDate } from "@/components/projects/ProjectDueDate";
import { ProjectLinks } from "@/components/projects/ProjectLinks";
import { ProjectStatusLabel } from "@/components/projects/ProjectStatusLabel";
import { ProjectTeamAvatars } from "@/components/projects/ProjectTeamAvatars";
import { cn } from "@/lib/utils";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { orderTeamMembersByIds } from "@/utils/team/teamMemberDisplayUtils";

// One project of any kind in its list. members: everyone in the agency, or undefined while their names are missing.
// Without onToggleSelect there is no check box, without canSelect it can't be ticked, and without hasLinks there is no
// column for them
export function ProjectsTableRow({ project, to, gridClass, members, hasLinks, isSelected, canSelect, onToggleSelect }) {
  const teamIds = project.team_member_ids;

  return (
    <DataTableRow to={to} className={cn("grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5", gridClass)}>
      {onToggleSelect ? (
        <RowCheckbox
          checked={isSelected}
          disabled={!canSelect}
          onCheckedChange={() => onToggleSelect(project.id)}
          ariaLabel={`Select ${project.project_name}`}
        />
      ) : null}
      <div>
        <p className="font-semibold">{project.project_name}</p>
        <p className="text-xs font-normal text-muted-foreground">{project.clients?.client_name}</p>
      </div>
      <div>
        <ProjectStatusLabel project={project} />
      </div>
      <div className="text-muted-foreground">
        <ProjectDueDate project={project} />
      </div>
      <div className="text-muted-foreground">{project.team_members?.member_name ?? "—"}</div>
      <div className="text-muted-foreground">
        {members ? <ProjectTeamAvatars members={orderTeamMembersByIds(members, teamIds)} /> : `${teamIds.length} people`}
      </div>
      {hasLinks ? (
        // On a phone the links have a row of their own
        <div className="max-md:basis-full! max-md:pb-1" onClick={stopRowClick} onKeyDown={(event) => event.stopPropagation()}>
          <ProjectLinks project={project} />
        </div>
      ) : null}
    </DataTableRow>
  );
}
