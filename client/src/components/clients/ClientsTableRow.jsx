import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { cn } from "@/lib/utils";
import { getClientStatus, getRenewal } from "@/utils/clients/clientStatus";
import { formatDate } from "@/utils/shared/formatDate";
import { formatInr } from "@/utils/shared/formatInr";

// How close the renewal of a client is, such as "In 12 days". Red when it is late, dark when it is soon
function RenewalHint({ client }) {
  const renewal = getRenewal(client);
  if (!renewal) return null;

  return (
    <span
      className={cn(
        "text-xs text-muted-foreground",
        renewal.isSoon && "font-semibold text-foreground",
        renewal.isLate && "font-semibold text-destructive",
      )}
    >
      {renewal.text}
    </span>
  );
}

// One client in the list. A click opens the client. Without onToggleSelect there is no check box, and without
// canSelect it can't be ticked
export function ClientsTableRow({ client, gridClass, isSelected, canSelect, onToggleSelect }) {
  return (
    <DataTableRow
      to={buildClientDetailPath(client.id)}
      className={gridClass}
    >
      {onToggleSelect ? (
        <RowCheckbox
          checked={isSelected}
          disabled={!canSelect}
          onCheckedChange={() => onToggleSelect(client.id)}
          ariaLabel={`Select ${client.client_name}`}
        />
      ) : null}
      <div>
        <span className="block font-semibold">{client.client_name}</span>
        {client.primary_contact_name ? (
          <span className="block text-xs font-normal text-muted-foreground">{client.primary_contact_name}</span>
        ) : null}
      </div>
      <div>{client.account_owner?.member_name ?? <EmptyCell />}</div>
      <div className="text-right tabular-nums">{client.retainer_monthly === null ? <EmptyCell /> : formatInr(client.retainer_monthly)}</div>
      <div>
        {client.renewal_date ? <span className="block">{formatDate(client.renewal_date)}</span> : <EmptyCell />}
        <RenewalHint client={client} />
      </div>
      <div>
        <StatusLabel {...getClientStatus(client)} />
      </div>
    </DataTableRow>
  );
}
