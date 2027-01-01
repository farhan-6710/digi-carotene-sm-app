import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { PageLayout } from "@/components/layout/PageLayout";
import { DeleteRoleDialog } from "@/components/roles/DeleteRoleDialog";
import { RoleFormSheet } from "@/components/roles/RoleFormSheet";
import { RolesTableRow } from "@/components/roles/RolesTableRow";
import { SettingsTabs } from "@/components/settings/SettingsTabs";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchRoles } from "@/services/roles/rolesService";

const GRID_CLASS = "grid-cols-[minmax(0,1fr)_6rem_minmax(0,3fr)_5rem]";
const COLUMNS = [{ label: "Role" }, { label: "People" }, { label: "Permissions" }, { label: "" }];

// Settings → Roles: what each role may see and do. Only for admins
export function RolesPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [deletingRole, setDeletingRole] = useState(null);

  // Fetch the roles using the roles API
  const rolesQuery = useQuery({ queryKey: QUERY_KEYS.ROLES, queryFn: fetchRoles });
  const roles = rolesQuery.data ?? [];

  // role: null adds a new one
  const openForm = (role) => {
    setEditingRole(role);
    setIsFormOpen(true);
  };

  const form = isFormOpen ? <RoleFormSheet key="form" role={editingRole} onClose={() => setIsFormOpen(false)} /> : null;
  const question = deletingRole ? (
    <DeleteRoleDialog key="delete" role={deletingRole} onClose={() => setDeletingRole(null)} />
  ) : null;

  return (
    <PageLayout
      heading="Settings"
      description="Choose what each role may see and do."
      tabs={<SettingsTabs activeId="roles" />}
      error={rolesQuery.error?.message}
      onRetry={() => void rolesQuery.refetch()}
      dialog={form ?? question}
    >
      {rolesQuery.isLoadingError ? null : (
        <DataTable
          title="Roles"
          count={rolesQuery.data?.length}
          gridClass={GRID_CLASS}
          columns={COLUMNS}
          isLoading={rolesQuery.isPending}
          isEmpty={roles.length === 0}
          emptyPicture="no-team-members"
          emptyMessage="No roles yet. Add the first one, then give it to people in Team."
          actions={
            <Button type="button" variant="primary" size="sm" onClick={() => openForm(null)} disabled={!rolesQuery.data}>
              <Plus aria-hidden="true" />
              Add role
            </Button>
          }
        >
          {roles.map((role) => (
            <RolesTableRow
              key={role.id}
              role={role}
              gridClass={GRID_CLASS}
              onEdit={() => openForm(role)}
              onDelete={() => setDeletingRole(role)}
            />
          ))}
        </DataTable>
      )}
    </PageLayout>
  );
}
