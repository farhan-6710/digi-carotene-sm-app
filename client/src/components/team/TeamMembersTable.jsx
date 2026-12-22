import { useMemo } from "react";

import { TeamMembersTableRow } from "@/components/team/TeamMembersTableRow";
import {
  TEAM_DIRECTORY_BULK_GRID_CLASS,
  teamDirectoryColumns,
  teamDirectoryConfig,
} from "@/constants/team/teamDirectory";
import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { DataTable } from "@/components/shared/DataTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";

export function TeamMembersTable({
  members,
  isLoading,
  canEdit,
  canDelete = false,
  selectedIds = [],
  allVisibleSelected = false,
  isDeleting = false,
  onToggleSelect,
  onToggleAllVisible,
  onClearSelection,
  onBulkDelete,
  onEditMember,
  searchQuery,
  onSearchQueryChange,
  emptyAction,
}) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const columns = useBulkSelectColumns(teamDirectoryColumns, {
    enabled: canDelete,
    allVisibleSelected: allVisibleSelected,
    onToggleAllVisible: onToggleAllVisible,
    ariaLabel: "Select all team members",
    disabled: isLoading || members.length === 0,
  });

  return (
    <DataTable
      title={teamDirectoryConfig.title}
      description={teamDirectoryConfig.description}
      gridClass={
        canDelete ? TEAM_DIRECTORY_BULK_GRID_CLASS : teamDirectoryConfig.gridClass
      }
      columns={columns}
      emptyMessage={
        searchQuery.trim()
          ? "No team members match that search."
          : teamDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      emptyAction={searchQuery.trim() ? undefined : emptyAction}
      isEmpty={members.length === 0}
      headerAside={
        <TableFilters
          title="Team filters"
          leading={
            canDelete && onClearSelection && onBulkDelete ? (
              <BulkDeleteBar
                selectedCount={selectedIds.length}
                singularLabel="team member"
                pluralLabel="team members"
                isDeleting={isDeleting}
                onClear={onClearSelection}
                onConfirmDelete={onBulkDelete}
              />
            ) : null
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
          selected={selectedSet.has(member.id)}
          onToggleSelect={onToggleSelect}
          onEditMember={onEditMember}
        />
      ))}
    </DataTable>
  );
}
