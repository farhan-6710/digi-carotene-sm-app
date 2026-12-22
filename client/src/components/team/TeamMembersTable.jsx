import { DeleteTeamMembersBar } from "@/components/team/DeleteTeamMembersBar";
import { TeamMembersTableRow } from "@/components/team/TeamMembersTableRow";
import { TEAM_TABLE_BULK_GRID_CLASS, TEAM_TABLE_COLUMNS, TEAM_TABLE_GRID_CLASS } from "@/constants/team/teamTable";
import { BRAND } from "@/constants/shared/brand";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { DataTable } from "@/components/shared/DataTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of team members, with a search and a checkbox per row for those who may delete
export function TeamMembersTable({
  members,
  isLoading,
  canEdit,
  canDelete,
  onEditMember,
  searchQuery,
  onSearchQueryChange,
  emptyAction,
}) {
  const selection = useBulkSelection(members.map((member) => member.id));
  const columns = useBulkSelectColumns(TEAM_TABLE_COLUMNS, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all team members",
    disabled: isLoading || members.length === 0,
  });
  const isFiltered = searchQuery.trim() !== "";

  return (
    <DataTable
      title="Team Directory"
      description={`${BRAND.name} team and their roles.`}
      gridClass={canDelete ? TEAM_TABLE_BULK_GRID_CLASS : TEAM_TABLE_GRID_CLASS}
      columns={columns}
      emptyMessage={
        isFiltered
          ? "No team members match that search."
          : 'No team members found. Click "Add Team Member" to get started.'
      }
      isLoading={isLoading}
      emptyAction={isFiltered ? undefined : emptyAction}
      isEmpty={members.length === 0}
      headerAside={
        <TableFilters
          title="Team filters"
          leading={
            canDelete ? <DeleteTeamMembersBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null
          }
          search={
            <TableSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search team"
              disabled={isLoading}
            />
          }
        />
      }
    >
      {members.map((member) => (
        <TeamMembersTableRow
          key={member.id}
          member={member}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selection.isSelected(member.id)}
          onToggleSelect={selection.toggle}
          onEditMember={onEditMember}
        />
      ))}
    </DataTable>
  );
}
