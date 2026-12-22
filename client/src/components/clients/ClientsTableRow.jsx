import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import {
  CLIENTS_DIRECTORY_BULK_ROW_GRID_CLASS,
  CLIENTS_DIRECTORY_ROW_GRID_CLASS,
} from "@/constants/clients/clientsDirectory";
import {
  formatClientDate,
  isRenewalDueSoon,
} from "@/utils/clients/clientAccountUtils";
import { formatRupees } from "@/utils/settings/auditLogUtils";
import { RowCheckbox } from "@/components/shared/RowCheckbox";
import { ActiveStatusLabel } from "@/components/shared/ActiveStatusSwitchField";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { stopRowClick } from "@/utils/shared/stopRowClick";
import { cn } from "@/lib/utils";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { toExternalUrl } from "@/utils/shared/externalUrl";
import { RowEditButton } from "@/components/shared/RowEditButton";

export function ClientsTableRow({
  client,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditClient,
}) {
  const website = client.website_name?.trim();

  return (
    <DataTableRow
      to={buildClientDetailPath(client.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? CLIENTS_DIRECTORY_BULK_ROW_GRID_CLASS
          : CLIENTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <RowCheckbox
          checked={selected}
          onCheckedChange={() => onToggleSelect(client.id)}
          ariaLabel={`Select ${client.client_name}`}
        />
      ) : null}
      <div className="text-sm font-medium text-foreground">
        {client.client_name}
      </div>

      <div className="text-sm text-muted-foreground">
        {client.primary_contact_name || (
          <EmptyCell />
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {client.mobile_number || <EmptyCell />}
      </div>

      <div className="text-sm text-muted-foreground">
        {website ? (
          <a
            href={toExternalUrl(website)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
            onClick={stopRowClick}
          >
            {website}
          </a>
        ) : (
          <EmptyCell />
        )}
      </div>

      <div className="truncate text-sm text-muted-foreground">
        {client.account_owner?.member_name ?? <EmptyCell />}
      </div>

      <div className="text-sm text-muted-foreground tabular-nums">
        {client.retainer_monthly === null ? (
          <EmptyCell />
        ) : (
          formatRupees(client.retainer_monthly)
        )}
      </div>

      <div
        className={cn(
          "text-sm",
          isRenewalDueSoon(client)
            ? "font-medium text-amber-700 dark:text-amber-300"
            : "text-muted-foreground",
        )}
      >
        {client.renewal_date ? (
          formatClientDate(client.renewal_date)
        ) : (
          <EmptyCell />
        )}
      </div>

      <div>
        <ActiveStatusLabel isActive={client.is_active} />
      </div>

      <div className="flex justify-end gap-2 text-right">
        {canEdit ? (
          <RowEditButton label="Edit client" onClick={() => onEditClient(client)} />
        ) : null}
      </div>
    </DataTableRow>
  );
}
