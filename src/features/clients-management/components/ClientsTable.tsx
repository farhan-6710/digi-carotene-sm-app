import { useMemo } from "react";

import { ClientsTableFilters } from "@/features/clients-management/components/ClientsTableFilters";
import { ClientsTableRow } from "@/features/clients-management/components/ClientsTableRow";
import {
  CLIENTS_DIRECTORY_BULK_GRID_CLASS,
  CLIENTS_DIRECTORY_MIN_WIDTH_PX,
  clientsDirectoryColumns,
  clientsDirectoryConfig,
} from "@/features/clients-management/constants/clientsDirectory";
import type { ClientsTableProps } from "@/features/clients-management/types/components";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { useBulkSelectColumns } from "@/shared/hooks/useBulkSelectColumns";

export function ClientsTable({
  clients,
  isLoading,
  canEdit,
  canDelete = false,
  selectedIds = [],
  allVisibleSelected = false,
  isDeleting = false,
  onToggleSelect,
  onToggleAllVisible,
  onClearSelection,
  onBulkDelete,
  onEditClient,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchQueryChange,
  renewalOnly,
  onRenewalOnlyChange,
  emptyAction,
}: ClientsTableProps) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const columns = useBulkSelectColumns(clientsDirectoryColumns, {
    enabled: canDelete,
    allVisibleSelected,
    onToggleAllVisible,
    ariaLabel: "Select all clients",
    disabled: isLoading || clients.length === 0,
  });

  return (
    <DirectoryTable
      title={clientsDirectoryConfig.title}
      description={clientsDirectoryConfig.description}
      gridClass={
        canDelete
          ? CLIENTS_DIRECTORY_BULK_GRID_CLASS
          : clientsDirectoryConfig.gridClass
      }
      columns={columns}
      contentMinWidthPx={CLIENTS_DIRECTORY_MIN_WIDTH_PX}
      emptyMessage={
        searchQuery.trim() || renewalOnly
          ? "No clients match these filters. Clear the search or the renewal filter."
          : clientsDirectoryConfig.emptyMessage
      }
      isLoading={isLoading}
      emptyAction={searchQuery.trim() || renewalOnly ? undefined : emptyAction}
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
            canDelete && onClearSelection && onBulkDelete ? (
              <DirectoryBulkDeleteBar
                selectedCount={selectedIds.length}
                singularLabel="client"
                pluralLabel="clients"
                isDeleting={isDeleting}
                onClear={onClearSelection}
                onConfirmDelete={onBulkDelete}
              />
            ) : null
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
          selected={selectedSet.has(client.id)}
          onToggleSelect={onToggleSelect}
          onEditClient={onEditClient}
        />
      ))}
    </DirectoryTable>
  );
}
