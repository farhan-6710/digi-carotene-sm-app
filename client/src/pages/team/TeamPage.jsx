import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, ShieldCheck } from "lucide-react";
import { Link } from "react-router";

import { PageLayout } from "@/components/layout/PageLayout";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { AdminSecurityNotice } from "@/components/team/AdminSecurityNotice";
import { TeamMemberFormSheet } from "@/components/team/TeamMemberFormSheet";
import { TeamMembersTable } from "@/components/team/TeamMembersTable";
import { Button } from "@/components/ui/button";
import { ROLES_SETTINGS_PATH } from "@/constants/routes/settingsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { ALL_ROLES, WITHOUT_ROLE } from "@/constants/team/teamTable";
import { usePermission } from "@/hooks/shared/usePermission";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchRoles } from "@/services/roles/rolesService";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { getRoleName } from "@/utils/team/teamMemberDisplayUtils";

const TEST_ACCOUNT_EMAIL_START = "claudetestaccount";

// The list of team members
export function TeamPage() {
  const { isAdmin } = usePermission();
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useUrlParam("role", ALL_ROLES);
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Fetch the team members using the team members API
  const members = useQuery({ queryKey: QUERY_KEYS.TEAM_MEMBERS, queryFn: fetchTeamMembers });

  // Fetch the roles for the filter
  const roles = usePickerOptions(QUERY_KEYS.ROLES, fetchRoles);
  const roleOptions = [
    { value: ALL_ROLES, label: "All roles" },
    ...roles.items.map((role) => ({ value: role.id, label: role.name })),
    { value: WITHOUT_ROLE, label: "No role" },
  ];

  // The test accounts are not real team members, so the list leaves them out. With a role chosen they are there: they
  // count as people of the role, and it can only be deleted when nobody has it
  const shownMembers = (members.data ?? []).filter(
    (member) =>
      (roleFilter === ALL_ROLES
        ? !member.email?.toLowerCase().startsWith(TEST_ACCOUNT_EMAIL_START)
        : (member.role?.id ?? WITHOUT_ROLE) === roleFilter) &&
      matchesTableSearch(searchQuery, [member.member_name, member.email, member.mobile_number, getRoleName(member.role)]),
  );

  return (
    <PageLayout
      heading="Team"
      description="Everyone who works here and what they may do. Open a person to see their work."
      error={members.error?.message}
      onRetry={() => void members.refetch()}
      actions={
        isAdmin ? (
          <>
            <Button asChild variant="outline">
              <Link to={ROLES_SETTINGS_PATH}>
                <ShieldCheck aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Roles</span>
              </Link>
            </Button>
            <Button variant="accent" onClick={() => setIsFormOpen(true)}>
              <Plus aria-hidden="true" />
              Add team member
            </Button>
          </>
        ) : null
      }
      dialog={isFormOpen ? <TeamMemberFormSheet member={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      {members.isLoadingError ? null : (
        <TeamMembersTable
          members={shownMembers}
          isLoading={members.isPending}
          isFiltered={searchQuery.trim() !== "" || roleFilter !== ALL_ROLES}
          isAdmin={isAdmin}
          emptyAction={isAdmin ? { label: "Add team member", onClick: () => setIsFormOpen(true) } : undefined}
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
                options={roleOptions}
                onOpenChange={roles.onOpenChange}
                isActive={roleFilter !== ALL_ROLES}
                disabled={members.isPending}
              />
            </TableFilters>
          }
        />
      )}

      {isAdmin && members.isSuccess ? <AdminSecurityNotice members={members.data} /> : null}
    </PageLayout>
  );
}
