import { Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { ClientDialog } from "@/components/clients/ClientDialog";
import { ClientsTable } from "@/components/clients/ClientsTable";
import { useClientDialog } from "@/hooks/clients/useClientDialog";
import { useClientsQuery } from "@/hooks/clients/useClientsQuery";
import { useClientsRenewalFilter } from "@/hooks/clients/useClientsRenewalFilter";
import { isRenewalDueSoon } from "@/utils/clients/clientAccountUtils";
import { CrmConfigProvider } from "@/providers/CrmConfigProvider";
import { useBulkDelete } from "@/hooks/shared/useBulkDelete";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";
import { deleteClientsByIds } from "@/services/clients/clientsService";

export function ClientsManagementPage() {
  return (
    <CrmConfigProvider>
      <ClientsManagementContent />
    </CrmConfigProvider>
  );
}

function ClientsManagementContent() {
  const { can } = usePermissions();
  const { renewalOnly, setRenewalOnly } = useClientsRenewalFilter();
  const { clients, isLoading, error, setError, reload } = useClientsQuery();
  const { openAddDialog, openEditDialog, dialog } = useClientDialog({
    reload,
    setError,
  });
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const canDelete = can("clients.delete");

  const filteredClients = useMemo(() => {
    return filterByActiveStatus(clients, statusFilter).filter(
      (client) =>
        (!renewalOnly || isRenewalDueSoon(client)) &&
        matchesTableSearch(searchQuery, [
          client.client_name,
          client.email,
          client.primary_contact_name,
          client.mobile_number,
          client.website_name,
          client.account_owner?.member_name,
        ]),
    );
  }, [clients, renewalOnly, searchQuery, statusFilter]);

  const filteredIds = useMemo(
    () => filteredClients.map((client) => client.id),
    [filteredClients],
  );
  const bulk = useBulkSelection(filteredIds);
  const deleteByIds = useCallback(
    (ids) => deleteClientsByIds(ids),
    [],
  );
  const { isDeleting, runBulkDelete } = useBulkDelete({
    deleteByIds,
    reload,
    clearSelection: bulk.clear,
    successMessage: "Selected clients deleted.",
  });

  return (
    <PageLayout
      heading="Clients Management"
      description="Manage client companies and contact details. Create projects under each client for social accounts and posts."
      error={error}
      onRetry={() => void reload()}
      actions={
        can("clients.create") ? (
          <Button onClick={openAddDialog}>
            <Plus className="mr-2 size-4" />
            Add Client
          </Button>
        ) : null
      }
      dialog={
        can("clients.create") || can("clients.update") ? (
          <ClientDialog {...dialog} />
        ) : null
      }
    >
      {error && clients.length === 0 ? null : (
        <ClientsTable
          clients={filteredClients}
          isLoading={isLoading}
          canEdit={can("clients.update")}
          canDelete={canDelete}
          selectedIds={bulk.selectedIds}
          allVisibleSelected={bulk.allVisibleSelected}
          isDeleting={isDeleting}
          onToggleSelect={bulk.toggle}
          onToggleAllVisible={bulk.toggleAllVisible}
          onClearSelection={bulk.clear}
          onBulkDelete={() => runBulkDelete(bulk.selectedIds)}
          onEditClient={openEditDialog}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          renewalOnly={renewalOnly}
          onRenewalOnlyChange={setRenewalOnly}
          emptyAction={can("clients.create") ? { label: "Add client", onClick: openAddDialog } : undefined}
        />
      )}
    </PageLayout>
  );
}
