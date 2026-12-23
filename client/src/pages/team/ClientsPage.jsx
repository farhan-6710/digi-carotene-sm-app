import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";

import { ClientFormSheet } from "@/components/clients/ClientFormSheet";
import { ClientsTable } from "@/components/clients/ClientsTable";
import { ClientsTableFilters } from "@/components/clients/ClientsTableFilters";
import { PageLayout } from "@/components/layout/PageLayout";
import { Button } from "@/components/ui/button";
import { RENEWAL_FILTER_PARAM, RENEWAL_FILTER_VALUE } from "@/constants/clients/clientAccount";
import { CLIENTS_TABLE_TITLES } from "@/constants/clients/clientsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { fetchClients } from "@/services/clients/clientsService";
import { getRenewal } from "@/utils/clients/clientAccountUtils";
import { filterByActiveStatus } from "@/utils/shared/activeStatusFilterUtils";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// True when the renewal is late or in the next 30 days
const isRenewalDue = (client) => {
  const renewal = getRenewal(client);
  return Boolean(renewal?.isLate || renewal?.isSoon);
};

// The list of clients
export function ClientsPage() {
  const { can } = usePermissions();
  const canCreate = can("clients.create");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // The filters. The renewal filter is also in the address, as ?renewal=30
  const [statusFilter, setStatusFilter] = useState("active");
  const [searchQuery, setSearchQuery] = useState("");
  const [renewal, setRenewal] = useUrlParam(RENEWAL_FILTER_PARAM, "");
  const renewalOnly = renewal === RENEWAL_FILTER_VALUE;

  // Fetch the clients using the clients API
  const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

  const shownClients = filterByActiveStatus(clients.data ?? [], statusFilter).filter(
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
      description="Every brand we work for. Open one to see how it stands and what comes next."
      error={clients.error?.message}
      onRetry={() => void clients.refetch()}
      actions={
        canCreate ? (
          <Button variant="accent" onClick={() => setIsFormOpen(true)}>
            <Plus aria-hidden="true" />
            Add client
          </Button>
        ) : null
      }
      dialog={isFormOpen ? <ClientFormSheet client={null} onClose={() => setIsFormOpen(false)} /> : null}
    >
      {clients.isLoadingError ? null : (
        <ClientsTable
          title={CLIENTS_TABLE_TITLES[statusFilter]}
          clients={shownClients}
          isLoading={clients.isPending}
          isFiltered={searchQuery.trim() !== "" || renewalOnly || statusFilter === "inactive"}
          canDelete={can("clients.delete")}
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
            />
          }
        />
      )}
    </PageLayout>
  );
}
