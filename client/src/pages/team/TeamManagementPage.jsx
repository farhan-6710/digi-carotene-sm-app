import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { AdminSecurityNotice } from "@/components/team/AdminSecurityNotice";
import { TeamMemberDialog } from "@/components/team/TeamMemberDialog";
import { TeamMembersTable } from "@/components/team/TeamMembersTable";
import { useTeamMemberDialog } from "@/hooks/team/useTeamMemberDialog";
import { useTeamMembersQuery } from "@/hooks/team/useTeamMembersQuery";
import { useBulkDelete } from "@/hooks/shared/useBulkDelete";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { PageLayout } from "@/components/layout/PageLayout";
import { BRAND } from "@/constants/shared/brand";
import { Button } from "@/components/ui/button";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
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
        matchesTableSearch(searchQuery, [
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
  const bulk = useBulkSelection(filteredIds);
  const deleteByIds = useCallback(
    (ids) => deleteTeamMembersByIds(ids),
    [],
  );
  const { isDeleting, runBulkDelete } = useBulkDelete({
    deleteByIds,
    reload,
    clearSelection: bulk.clear,
    successMessage: "Selected team members deleted.",
  });

  return (
    <PageLayout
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
    </PageLayout>
  );
}
