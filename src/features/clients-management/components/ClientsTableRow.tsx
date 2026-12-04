import { Pencil } from "lucide-react";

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
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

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
        "grid items-center gap-2 px-6 py-4 sm:gap-4",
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
          <span className="text-muted-foreground/50">—</span>
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        {client.mobile_number || <span className="text-muted-foreground/50">—</span>}
      </div>

      <div className="text-sm text-muted-foreground">
        {website ? (
          <a
            href={website.startsWith("http") ? website : `https://${website}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
            onClick={stopDirectoryRowNav}
          >
            {website}
          </a>
        ) : (
          <span className="text-muted-foreground/50">—</span>
        )}
      </div>

      <div className="truncate text-sm text-muted-foreground">
        {client.account_owner?.member_name ?? <span className="text-muted-foreground/50">—</span>}
      </div>

      <div className="text-sm text-muted-foreground tabular-nums">
        {client.retainer_monthly === null ? (
          <span className="text-muted-foreground/50">—</span>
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
          <span className="text-muted-foreground/50">—</span>
        )}
      </div>

      <div>
        <ActiveStatusLabel isActive={client.is_active} />
      </div>

      <div className="flex justify-end gap-2 text-right">
        {canEdit ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
            onClick={(event) => {
              stopDirectoryRowNav(event);
              onEditClient(client);
            }}
          >
            <Pencil className="size-3.5" />
            <span className="sr-only">Edit Client</span>
          </Button>
        ) : null}
      </div>
    </DirectoryTableRow>
  );
}
