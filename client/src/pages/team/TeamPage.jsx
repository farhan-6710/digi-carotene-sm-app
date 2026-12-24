import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { AdminSecurityNotice } from "@/components/team/AdminSecurityNotice";
import { TeamMemberFormSheet } from "@/components/team/TeamMemberFormSheet";
import { TeamMembersTable } from "@/components/team/TeamMembersTable";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { teamMemberRoleLabel } from "@/constants/team/teamMemberRoles";
import { ALL_ROLES, ROLE_FILTER_OPTIONS } from "@/constants/team/teamTable";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const TEST_ACCOUNT_EMAIL_START = "claudetestaccount";

// The list of team members
export function TeamPage() {
  const { can } = usePermissions();
  const canCreate = can("team.create");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState(ALL_ROLES);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the team members using the team members API
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  // The test accounts are not real team members, so the list leaves them out
  const shownMembers = (members.data ?? []).filter(
    (member) =>
      !member.email?.toLowerCase().startsWith(TEST_ACCOUNT_EMAIL_START) &&
      (roleFilter === ALL_ROLES || member.team_role === roleFilter) &&
      matchesTableSearch(searchQuery, [
        member.member_name,
        member.email,
        member.mobile_number,
        teamMemberRoleLabel(member.team_role),
      ]),
  );

  return (
    <PageLayout
      heading="Team"
      description="Everyone who works here and what they may do. Open a person to see their work."
      error={members.error?.message}
      onRetry={() => void members.refetch()}
      actions={
        canCreate ? (
          <Button variant="accent" onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" />
            Add team member
          </Button>
        ) : null
      }
      dialog={isFormOpen ? <TeamMemberFormSheet member={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      {members.isLoadingError ? null : (
        <TeamMembersTable
          members={shownMembers}
          isLoading={members.isPending}
          isFiltered={searchQuery.trim() !== "" || roleFilter !== ALL_ROLES}
          canDelete={can("team.delete")}
          emptyAction={canCreate ? { label: "Add team member", onClick: () => setIsFormOpen(true) } : undefined}
          filters={
            <TableFilters
              activeCount={roleFilter === ALL_ROLES ? 0 : 1}
              search={
                <TableSearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search team"
                  disabled={members.isPending}
                />
              }
            >
              <FilterSelect
                label="Role"
                value={roleFilter}
                onChange={setRoleFilter}
                options={ROLE_FILTER_OPTIONS}
                isActive={roleFilter !== ALL_ROLES}
                disabled={members.isPending}
              />
            </TableFilters>
          }
        />
      )}

      {members.isSuccess ? <AdminSecurityNotice members={members.data} /> : null}
    </PageLayout>
  );
}
