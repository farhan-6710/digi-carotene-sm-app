import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { AdminSecurityNotice } from "@/features/team-management/components/AdminSecurityNotice";
import { TeamMemberDialog } from "@/features/team-management/components/TeamMemberDialog";
import { TeamMembersTable } from "@/features/team-management/components/TeamMembersTable";
import { useTeamMemberDialog } from "@/features/team-management/hooks/useTeamMemberDialog";
import { useTeamMembersQuery } from "@/features/team-management/hooks/useTeamMembersQuery";
import { useDirectoryBulkDelete } from "@/shared/hooks/useDirectoryBulkDelete";
import { useDirectoryBulkSelection } from "@/shared/hooks/useDirectoryBulkSelection";
import { usePermissions } from "@/shared/hooks/usePermissions";
import { PageShell } from "@/shared/components/PageShell";
import { BRAND } from "@/shared/constants/brand";
import { Button } from "@/shared/ui/button";
import { matchesListingSearch } from "@/shared/utils/listingSearch";
import { deleteTeamMembersByIds } from "@/services/team/teamMemberDeleteService";

export function TeamManagementPage() {
  const { can } = usePermissions();
  const { members, isLoading, error, setError, reload } = useTeamMembersQuery();
  const { openAddDialog, openEditDialog, dialog } = useTeamMemberDialog({
    reload,
    setError,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const canDelete = can("team.delete");

  const filteredMembers = useMemo(
    () =>
      members.filter((member) =>
        matchesListingSearch(searchQuery, [
          member.member_name,
          member.email,
          member.mobile_number,
          member.team_role,
        ]),
      ),
    [members, searchQuery],
  );

  const filteredIds = useMemo(
    () => filteredMembers.map((member) => member.id),
    [filteredMembers],
  );
  const bulk = useDirectoryBulkSelection(filteredIds);
  const deleteByIds = useCallback(
    (ids: string[]) => deleteTeamMembersByIds(ids),
    [],
  );
  const { isDeleting, runBulkDelete } = useDirectoryBulkDelete({
    deleteByIds,
    reload,
    clearSelection: bulk.clear,
    successMessage: "Selected team members deleted.",
  });

  return (
    <PageShell
      heading="Team Management"
      description={`Manage ${BRAND.name} specialists — SM executives, editors/designers, managers, sales managers/executives, and admins — with roles and contact details.`}
      error={error}
      actions={
        can("team.create") ? (
          <Button onClick={openAddDialog}>
            <Plus className="mr-2 size-4" />
            Add Team Member
          </Button>
        ) : null
      }
      dialog={
        can("team.create") || can("team.update") ? (
          <TeamMemberDialog {...dialog} />
        ) : null
      }
    >
      {!isLoading && !error ? <AdminSecurityNotice members={members} /> : null}

      {error && members.length === 0 ? null : (
        <TeamMembersTable
          emptyAction={can("team.create") ? { label: "Add team member", onClick: openAddDialog } : undefined}
          members={filteredMembers}
          isLoading={isLoading}
          canEdit={can("team.update")}
          canDelete={canDelete}
          selectedIds={bulk.selectedIds}
          allVisibleSelected={bulk.allVisibleSelected}
          isDeleting={isDeleting}
          onToggleSelect={bulk.toggle}
          onToggleAllVisible={bulk.toggleAllVisible}
          onClearSelection={bulk.clear}
          onBulkDelete={() => runBulkDelete(bulk.selectedIds)}
          onEditMember={openEditDialog}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
        />
      )}
    </PageShell>
  );
}
