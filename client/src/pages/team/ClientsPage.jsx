import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { ClientsTable } from "@/components/clients/ClientsTable";
import { ClientsTableFilters } from "@/components/clients/ClientsTableFilters";
import { PageLayout } from "@/components/layout/PageLayout";
import { PermissionButton } from "@/components/shared/PermissionButton";
import { RENEWAL_FILTER_PARAM, RENEWAL_FILTER_VALUE } from "@/constants/clients/clientAccount";
import { CLIENTS_TABLE_TITLES } from "@/constants/clients/clientsTable";
import { CLIENT_STATUS_FILTER_OPTIONS } from "@/constants/shared/activeStatusFilter";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermission } from "@/hooks/shared/usePermission";
import { useClearUrlParams } from "@/hooks/shared/useClearUrlParams";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { getRenewal } from "@/utils/clients/clientStatus";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

const STATUSES = CLIENT_STATUS_FILTER_OPTIONS.map((option) => option.value);

function sortActiveFirst(clients) {
  return [...clients].sort((a, b) => Number(b.is_active) - Number(a.is_active));
}

// The clients that match the active filter
function filterClientsByStatus(clients, filter) {
  if (filter === "all") {
    return sortActiveFirst(clients);
  }

  if (filter === "active") {
    return clients.filter((client) => client.is_active);
  }

  return clients.filter((client) => !client.is_active);
}

// True when the renewal is late or in the next 30 days
const isRenewalDue = (client) => {
  const renewal = getRenewal(client);
  return Boolean(renewal?.isLate || renewal?.isSoon);
};

// The list of clients
export function ClientsPage() {
  const canCreate = usePermission().can("clients.create");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // The filters. Status and renewal are in the address, such as ?status=all&renewal=30
  const [statusFilter, setStatusFilter] = useUrlParam("status", "active", STATUSES);
  const [searchQuery, setSearchQuery] = useState("");
  const [renewal, setRenewal] = useUrlParam(RENEWAL_FILTER_PARAM, "");
  const clearFilters = useClearUrlParams(["status", RENEWAL_FILTER_PARAM]);
  const renewalOnly = renewal === RENEWAL_FILTER_VALUE;

  // Fetch the clients using the clients API
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  const shownClients = filterClientsByStatus(clients.data ?? [], statusFilter).filter(
    (client) =>
      (!renewalOnly || isRenewalDue(client)) &&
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
    <PageLayout
      heading="Clients"
      description="Open a client to see their projects, contact details and what comes next."
      error={clients.error?.message}
      onRetry={() => void clients.refetch()}
      actions={
        <PermissionButton permission="clients.create" variant="accent" onClick={() => setIsFormOpen(true)}>
          <Plus aria-hidden="true" />
          Add client
        </PermissionButton>
      }
      dialog={isFormOpen ? <ClientFormSheet client={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      {clients.isLoadingError ? null : (
        <ClientsTable
          title={CLIENTS_TABLE_TITLES[statusFilter]}
          clients={shownClients}
          isLoading={clients.isPending}
          isFiltered={searchQuery.trim() !== "" || renewalOnly || statusFilter === "inactive"}
          emptyAction={canCreate ? { label: "Add client", onClick: () => setIsFormOpen(true) } : undefined}
          filters={
            <ClientsTableFilters
              isLoading={clients.isPending}
              statusFilter={statusFilter}
              onStatusFilterChange={setStatusFilter}
              searchQuery={searchQuery}
              onSearchQueryChange={setSearchQuery}
              renewalOnly={renewalOnly}
              onRenewalOnlyChange={(isOn) => setRenewal(isOn ? RENEWAL_FILTER_VALUE : "")}
              onClear={clearFilters}
            />
          }
        />
      )}
    </PageLayout>
  );
}
