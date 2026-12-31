import { useState } from "react";

import { AccountRow } from "@/components/results/accounts/AccountRow";
import { DataTable } from "@/components/shared/DataTable";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { ACCOUNTS_COLUMNS, ACCOUNTS_GRID_CLASS } from "@/constants/results/accounts/accounts";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

function getEmptyMessage(isEmptyFilter, canConnect) {
  if (isEmptyFilter) return "No account matches. Change the search or choose All accounts.";
  if (canConnect) return "No account connected yet. Connect the first one to see its results.";
  return "No account connected yet.";
}

// The connected accounts, by client. title: what the chosen card shows. isFiltered: a card above it is chosen.
// Without onEdit the accounts can only be looked at and updated
export function AccountsTable({ title, rows, isLoading, isFiltered, onEdit, onUpdateNumbers }) {
  const [search, setSearch] = useState("");
  const shown = rows.filter((row) => matchesTableSearch(search, [row.name, row.clientName, row.externalId]));
  const isEmptyFilter = isFiltered || search.trim() !== "";

  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : shown.length}
      gridClass={ACCOUNTS_GRID_CLASS}
      columns={ACCOUNTS_COLUMNS}
      isLoading={isLoading}
      isEmpty={shown.length === 0}
      emptyPicture={isEmptyFilter ? "nothing-found" : "no-accounts"}
      emptyMessage={getEmptyMessage(isEmptyFilter, Boolean(onEdit))}
      actions={<TableSearchInput value={search} onChange={setSearch} placeholder="Search accounts" />}
    >
      {shown.map((row) => (
        <AccountRow
          key={row.id}
          row={row}
          onEdit={onEdit && (() => onEdit(row))}
          onUpdateNumbers={() => onUpdateNumbers(row)}
        />
      ))}
    </DataTable>
  );
}
