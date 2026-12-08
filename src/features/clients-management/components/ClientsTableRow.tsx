
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import {
  CLIENTS_DIRECTORY_BULK_ROW_GRID_CLASS,
  CLIENTS_DIRECTORY_ROW_GRID_CLASS,
} from "@/features/clients-management/constants/clientsDirectory";
import {
  formatClientDate,
  isRenewalDueSoon,
} from "@/features/clients-management/utils/clientAccountUtils";
import { formatRupees } from "@/features/settings/utils/auditLogUtils";
import { DirectoryBulkCheckbox } from "@/shared/components/DirectoryBulkCheckbox";
import type { ClientsTableRowProps } from "@/features/clients-management/types/components";
import { ActiveStatusLabel } from "@/shared/components/ActiveStatusSwitchField";
import { DirectoryTableRow } from "@/shared/components/DirectoryTableRow";
import { stopDirectoryRowNav } from "@/shared/utils/directoryTableRow";
import { cn } from "@/shared/lib/utils";
import { EmptyDash } from "@/shared/components/EmptyDash";
import { toExternalUrl } from "@/shared/utils/externalUrl";
import { DirectoryRowEditButton } from "@/shared/components/DirectoryRowEditButton";

export function ClientsTableRow({
  client,
  canEdit,
  canDelete = false,
  selected = false,
  onToggleSelect,
  onEditClient,
}: ClientsTableRowProps) {
  const website = client.website_name?.trim();

  return (
    <DirectoryTableRow
      to={buildClientDetailPath(client.id)}
      className={cn(
        "grid items-center gap-2 px-4 py-3 sm:px-5 sm:gap-4",
        canDelete
          ? CLIENTS_DIRECTORY_BULK_ROW_GRID_CLASS
          : CLIENTS_DIRECTORY_ROW_GRID_CLASS,
      )}
    >
      {canDelete && onToggleSelect ? (
        <DirectoryBulkCheckbox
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
          <EmptyDash />
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {client.mobile_number || <EmptyDash />}
      </div>

      <div className="text-sm text-muted-foreground">
        {website ? (
          <a
            href={toExternalUrl(website)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
            onClick={stopDirectoryRowNav}
          >
            {website}
          </a>
        ) : (
          <EmptyDash />
        )}
      </div>

      <div className="truncate text-sm text-muted-foreground">
        {client.account_owner?.member_name ?? <EmptyDash />}
      </div>

      <div className="text-sm text-muted-foreground tabular-nums">
        {client.retainer_monthly === null ? (
          <EmptyDash />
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
          <EmptyDash />
        )}
      </div>

      <div>
        <ActiveStatusLabel isActive={client.is_active} />
      </div>

      <div className="flex justify-end gap-2 text-right">
        {canEdit ? (
          <DirectoryRowEditButton label="Edit client" onClick={() => onEditClient(client)} />
        ) : null}
      </div>
    </DirectoryTableRow>
  );
}
