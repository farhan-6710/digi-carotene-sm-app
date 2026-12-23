import { ClientsTableRow } from "@/components/clients/ClientsTableRow";
import { DeleteClientsBar } from "@/components/clients/DeleteClientsBar";
import { DataTable } from "@/components/shared/DataTable";
import {
  CLIENTS_TABLE_BULK_GRID_CLASS,
  CLIENTS_TABLE_COLUMNS,
  CLIENTS_TABLE_GRID_CLASS,
} from "@/constants/clients/clientsTable";
import { useBulkSelectColumns } from "@/hooks/shared/useBulkSelectColumns";
import { useBulkSelection } from "@/hooks/shared/useBulkSelection";

// The list of clients, with a checkbox per row for those who may delete. filters: the search and filters above it
export function ClientsTable({ title, clients, isLoading, isFiltered, canDelete, filters, emptyAction }) {
  const selection = useBulkSelection(clients.map((client) => client.id));
  const columns = useBulkSelectColumns(CLIENTS_TABLE_COLUMNS, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all clients",
    disabled: isLoading || clients.length === 0,
  });
  const gridClass = canDelete ? CLIENTS_TABLE_BULK_GRID_CLASS : CLIENTS_TABLE_GRID_CLASS;

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : clients.length}
      gridClass={gridClass}
      columns={columns}
      emptyPicture={isFiltered ? "nothing-found" : "no-clients"}
      emptyMessage={
        isFiltered ? "No clients match. Change the search or the filters." : "No clients yet. Add the first one."
      }
      emptyAction={isFiltered ? undefined : emptyAction}
      isLoading={isLoading}
      isEmpty={clients.length === 0}
      actions={
        <>
          {canDelete ? <DeleteClientsBar selectedIds={selection.selectedIds} onClear={selection.clear} /> : null}
          {filters}
        </>
      }
    >
      {clients.map((client) => (
        <ClientsTableRow
          key={client.id}
          client={client}
          gridClass={gridClass}
          canDelete={canDelete}
          isSelected={selection.isSelected(client.id)}
          onToggleSelect={() => selection.toggle(client.id)}
        />
      ))}
    </DataTable>
  );
}
