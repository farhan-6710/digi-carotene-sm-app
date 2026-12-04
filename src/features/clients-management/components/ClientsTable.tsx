import { useMemo } from "react";

import { ClientsRenewalFilter } from "@/features/clients-management/components/ClientsRenewalFilter";
import { ClientsTableRow } from "@/features/clients-management/components/ClientsTableRow";
import {
  CLIENTS_DIRECTORY_BULK_GRID_CLASS,
  CLIENTS_DIRECTORY_MIN_WIDTH_PX,
  clientsDirectoryColumns,
  clientsDirectoryConfig,
} from "@/features/clients-management/constants/clientsDirectory";
import type { ClientsTableProps } from "@/features/clients-management/types/components";
import { ActiveStatusFilter } from "@/shared/components/ActiveStatusFilter";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import { DirectoryBulkDeleteBar } from "@/shared/components/DirectoryBulkDeleteBar";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { ACTIVE_STATUS_FILTER_OPTIONS } from "@/shared/constants/activeStatusFilter";
import { DirectoryTable } from "@/shared/components/DirectoryTable";
import type { DirectoryTableColumn } from "@/shared/types/components";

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
}: ClientsTableProps) {
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const columns = useMemo((): DirectoryTableColumn[] => {
    if (!canDelete || !onToggleAllVisible) {
      return clientsDirectoryColumns;
    }
    return [
      {
        id: "bulk",
        label: "Select",
        header: (
          <DirectoryBulkCheckbox
            checked={allVisibleSelected}
            onCheckedChange={onToggleAllVisible}
            ariaLabel="Select all clients"
            disabled={isLoading || clients.length === 0}
          />
        ),
      },
      ...clientsDirectoryColumns,
    ];
  }, [
    allVisibleSelected,
    canDelete,
    clients.length,
    isLoading,
    onToggleAllVisible,
  ]);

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
      isEmpty={clients.length === 0}
      headerAside={
        <ListingFiltersChrome
          title="Client filters"
          activeCount={(statusFilter !== "active" ? 1 : 0) + (renewalOnly ? 1 : 0)}
          leading={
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
          search={
            <ListingSearchInput
              value={searchQuery}
              onChange={onSearchQueryChange}
              placeholder="Search clients"
              disabled={isLoading}
            />
          }
        >
          <ActiveStatusFilter
            value={statusFilter}
            onChange={(value) =>
              onStatusFilterChange(value as typeof statusFilter)
            }
            options={ACTIVE_STATUS_FILTER_OPTIONS}
            disabled={isLoading}
            placeholder="Filter clients"
          />
          <ClientsRenewalFilter
            checked={renewalOnly}
            onCheckedChange={onRenewalOnlyChange}
            disabled={isLoading}
          />
        </ListingFiltersChrome>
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
