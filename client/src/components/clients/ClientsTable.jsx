import { ClientsTableFilters } from "@/components/clients/ClientsTableFilters";
import { ClientsTableRow } from "@/components/clients/ClientsTableRow";
import { DeleteClientsBar } from "@/components/clients/DeleteClientsBar";
import {
  CLIENTS_TABLE_BULK_GRID_CLASS,
  CLIENTS_TABLE_COLUMNS,
  CLIENTS_TABLE_GRID_CLASS,
  CLIENTS_TABLE_MIN_WIDTH_PX,
} from "@/constants/clients/clientsTable";
import { DataTable } from "@/components/shared/DataTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of clients, with its filters and a checkbox per row for those who may delete
export function ClientsTable({
  clients,
  isLoading,
  canEdit,
  canDelete,
  onEditClient,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
  emptyAction,
}) {
  const selection = useBulkSelection(clients.map((client) => client.id));
  const columns = useBulkSelectColumns(CLIENTS_TABLE_COLUMNS, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all clients",
    disabled: isLoading || clients.length === 0,
  });
  const isFiltered = searchQuery.trim() !== "" || renewalOnly;

  return (
    <DataTable
      title="Clients Directory"
      description="Company registry for portal access. Social accounts live on projects."
      gridClass={canDelete ? CLIENTS_TABLE_BULK_GRID_CLASS : CLIENTS_TABLE_GRID_CLASS}
      columns={columns}
      contentMinWidthPx={CLIENTS_TABLE_MIN_WIDTH_PX}
      emptyMessage={
        isFiltered
          ? "No clients match these filters. Clear the search or the renewal filter."
          : 'No clients found. Click "Add Client" to register your first client.'
      }
      isLoading={isLoading}
      emptyAction={isFiltered ? undefined : emptyAction}
      isEmpty={clients.length === 0}
      headerAside={
        <ClientsTableFilters
          isLoading={isLoading}
          statusFilter={statusFilter}
          onStatusFilterChange={onStatusFilterChange}
          searchQuery={searchQuery}
          onSearchQueryChange={onSearchQueryChange}
          renewalOnly={renewalOnly}
          onRenewalOnlyChange={onRenewalOnlyChange}
          bulkBar={
            canDelete ? <DeleteClientsBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null
          }
        />
      }
    >
      {clients.map((client) => (
        <ClientsTableRow
          key={client.id}
          client={client}
          canEdit={canEdit}
          canDelete={canDelete}
          selected={selection.isSelected(client.id)}
          onToggleSelect={selection.toggle}
          onEditClient={onEditClient}
        />
      ))}
    </DataTable>
  );
}
