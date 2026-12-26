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
import { usePermission } from "@/hooks/shared/usePermission";

// The list of clients, with a checkbox per row for those who may delete. A client that this person may not
// delete can't be ticked. filters: the search and filters above it
export function ClientsTable({ title, clients, isLoading, isFiltered, filters, emptyAction }) {
  const { can } = usePermission();
  const canDelete = can("clients.delete");
  const deletableIds = clients.filter((client) => can("clients.delete", client)).map((client) => client.id);
  const selection = useBulkSelection(deletableIds);
  const columns = useBulkSelectColumns(CLIENTS_TABLE_COLUMNS, {
    enabled: canDelete,
    allVisibleSelected: selection.allVisibleSelected,
    onToggleAllVisible: selection.toggleAllVisible,
    ariaLabel: "Select all clients",
    disabled: isLoading || deletableIds.length === 0,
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
          isSelected={selection.isSelected(client.id)}
          canSelect={deletableIds.includes(client.id)}
          onToggleSelect={canDelete ? selection.toggle : undefined}
        />
      ))}
    </DataTable>
  );
}
