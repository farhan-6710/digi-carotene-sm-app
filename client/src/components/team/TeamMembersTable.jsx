import { DataTable } from "@/components/shared/DataTable";
import { DeleteTeamMembersBar } from "@/components/team/DeleteTeamMembersBar";
import { TeamMembersTableRow } from "@/components/team/TeamMembersTableRow";
import { TEAM_TABLE_BULK_GRID_CLASS, TEAM_TABLE_COLUMNS, TEAM_TABLE_GRID_CLASS } from "@/constants/team/teamTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of team members, with a checkbox per row for admins, who may delete. filters: the search and filter above it
export function TeamMembersTable({ members, isLoading, isFiltered, isAdmin, filters, emptyAction }) {
  const selection = useBulkSelection(members.map((member) => member.id));
  const columns = useBulkSelectColumns(TEAM_TABLE_COLUMNS, {
    enabled: isAdmin,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all team members",
    disabled: isLoading || members.length === 0,
  });
  const gridClass = isAdmin ? TEAM_TABLE_BULK_GRID_CLASS : TEAM_TABLE_GRID_CLASS;

  return (
    <DataTable
      title="Team members"
      count={isLoading ? undefined : members.length}
      gridClass={gridClass}
      columns={columns}
      emptyPicture={isFiltered ? "nothing-found" : "no-team-members"}
      emptyMessage={
        isFiltered ? "No team members match. Change the search or the role." : "No team members yet. Add the first one."
      }
      emptyAction={isFiltered ? undefined : emptyAction}
      isLoading={isLoading}
      isEmpty={members.length === 0}
      actions={
        <>
          {isAdmin ? (
            <DeleteTeamMembersBar
              selectedMembers={members.filter((member) => selection.isSelected(member.id))}
              onClear={selection.clear}
            />
          ) : null}
          {filters}
        </>
      }
    >
      {members.map((member) => (
        <TeamMembersTableRow
          key={member.id}
          member={member}
          gridClass={gridClass}
          isAdmin={isAdmin}
          isSelected={selection.isSelected(member.id)}
          onToggleSelect={() => selection.toggle(member.id)}
        />
      ))}
    </DataTable>
  );
}
