import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { AdminSecurityNotice } from "@/components/team/AdminSecurityNotice";
import { TeamMemberFormDialog } from "@/components/team/TeamMemberFormDialog";
import { TeamMembersTable } from "@/components/team/TeamMembersTable";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/shared/brand";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The list of team members
export function TeamManagementPage() {
  const { can } = usePermissions();
  const canCreate = can("team.create");
  const canEdit = can("team.update");
  const [searchQuery, setSearchQuery] = useState("");

  // The form dialog. No team member means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  // Fetch the team members using the team members API
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  const openForm = (member) => {
    setEditingMember(member);
    setIsFormOpen(true);
  };

  const shownMembers = (members.data ?? []).filter((member) =>
    matchesTableSearch(searchQuery, [member.member_name, member.email, member.mobile_number, member.team_role]),
  );

  return (
    <PageLayout
      heading="Team Management"
      description={`Manage ${BRAND.name} specialists — SM executives, editors/designers, managers, sales managers/executives, and admins — with roles and contact details.`}
      error={members.error?.message}
      onRetry={() => void members.refetch()}
      actions={
        canCreate ? (
          <Button onClick={() => openForm(null)}>
            <Plus className="mr-2 size-4" />
            Add Team Member
          </Button>
        ) : null
      }
      dialog={
        canCreate || canEdit ? (
          <TeamMemberFormDialog member={editingMember} open={isFormOpen} onOpenChange={setIsFormOpen} />
        ) : null
      }
    >
      {members.isSuccess ? <AdminSecurityNotice members={members.data} /> : null}

      {members.isLoadingError ? null : (
        <TeamMembersTable
          members={shownMembers}
          isLoading={members.isPending}
          canEdit={canEdit}
          canDelete={can("team.delete")}
          onEditMember={openForm}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          emptyAction={canCreate ? { label: "Add team member", onClick: () => openForm(null) } : undefined}
        />
      )}
    </PageLayout>
  );
}
