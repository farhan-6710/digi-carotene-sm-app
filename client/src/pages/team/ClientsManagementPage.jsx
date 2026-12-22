import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ClientFormDialog } from "@/components/clients/ClientFormDialog";
import { ClientsTable } from "@/components/clients/ClientsTable";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { RENEWAL_FILTER_PARAM, RENEWAL_FILTER_VALUE } from "@/constants/clients/clientAccount";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { CrmConfigProvider } from "@/providers/CrmConfigProvider";
import { fetchClients } from "@/services/clients/clientsService";
import { isRenewalDueSoon } from "@/utils/clients/clientAccountUtils";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The list of clients
export function ClientsManagementPage() {
  const { can } = usePermissions();
  const canCreate = can("clients.create");
  const canEdit = can("clients.update");

  // The filters. The renewal filter is also in the address, as ?renewal=30
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [renewal, setRenewal] = useUrlParam(RENEWAL_FILTER_PARAM, "");
  const renewalOnly = renewal === RENEWAL_FILTER_VALUE;

  // The form dialog. No client means a new one
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  // Fetch the clients using the clients API
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  const openForm = (client) => {
    setEditingClient(client);
    setIsFormOpen(true);
  };

  const shownClients = filterByActiveStatus(clients.data ?? [], statusFilter).filter(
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

  return (
    <CrmConfigProvider>
      <PageLayout
        heading="Clients Management"
        description="Manage client companies and contact details. Create projects under each client for social accounts and posts."
        error={clients.error?.message}
        onRetry={() => void clients.refetch()}
        actions={
          canCreate ? (
            <Button onClick={() => openForm(null)}>
              <Plus className="mr-2 size-4" />
              Add Client
            </Button>
          ) : null
        }
        dialog={
          canCreate || canEdit ? (
            <ClientFormDialog client={editingClient} open={isFormOpen} onOpenChange={setIsFormOpen} />
          ) : null
        }
      >
        {clients.isLoadingError ? null : (
          <ClientsTable
            clients={shownClients}
            isLoading={clients.isPending}
            canEdit={canEdit}
            canDelete={can("clients.delete")}
            onEditClient={openForm}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            renewalOnly={renewalOnly}
            onRenewalOnlyChange={(isOn) => setRenewal(isOn ? RENEWAL_FILTER_VALUE : "")}
            emptyAction={canCreate ? { label: "Add client", onClick: () => openForm(null) } : undefined}
          />
        )}
      </PageLayout>
    </CrmConfigProvider>
  );
}
