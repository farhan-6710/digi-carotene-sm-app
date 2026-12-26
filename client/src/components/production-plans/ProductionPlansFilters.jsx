import { ComboBox } from "@/components/shared/ComboBox";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { PLANS_ALL_CLIENTS } from "@/constants/routes/productionPlansRoutes";

// The search and the client filter above the list of production plans.
// clients: null for a person who may not see the clients. Then there is only the search
export function ProductionPlansFilters({ searchQuery, onSearchQueryChange, clients, clientId, onClientChange, disabled }) {
  const clientOptions = clients
    ?.map((client) => ({ value: client.id, label: client.client_name }))
    .toSorted((a, b) => a.label.localeCompare(b.label));

  return (
    <TableFilters
      activeCount={clientId === PLANS_ALL_CLIENTS ? 0 : 1}
      search={
        <TableSearchInput
          value={searchQuery}
          onChange={onSearchQueryChange}
          placeholder="Search plans"
          disabled={disabled}
        />
      }
    >
      {clients ? (
        <ComboBox
          value={clientId}
          onChange={(next) => onClientChange(next || PLANS_ALL_CLIENTS)}
          options={[{ value: PLANS_ALL_CLIENTS, label: "All clients" }, ...clientOptions]}
          disabled={disabled}
          placeholder="Filter by client"
          listTitle="Client"
          noMatchMessage="No matching clients found."
        />
      ) : null}
    </TableFilters>
  );
}
