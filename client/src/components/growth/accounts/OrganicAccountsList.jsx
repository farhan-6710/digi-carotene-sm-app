import { Pencil, Plus } from "lucide-react";

import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlatformBadge } from "@/components/growth/shared/PlatformBadge";
import { formatCompact } from "@/utils/growth/shared/formatters";
import { ORGANIC_ACCOUNTS_GRID_CLASS } from "@/constants/growth/accounts/accounts";

// The connected Instagram and Facebook accounts, with a button to connect one more
export function OrganicAccountsList({
  accounts,
  isLoading = false,
  onAdd,
  onEdit,
}) {
  return (
    <DataTable
      title="Organic Accounts"
      description="Connected Instagram and Facebook profiles for organic insights."
      gridClass={ORGANIC_ACCOUNTS_GRID_CLASS}
      columns={[
        { label: "Account" },
        { label: "Platform" },
        { label: "Followers", align: "right" },
        { label: "Status" },
        { label: "", align: "right" },
      ]}
      isLoading={isLoading}
      count={accounts.length}
      isEmpty={accounts.length === 0}
      emptyPicture="no-accounts"
      emptyMessage="No organic accounts connected yet."
      actions={
        <Button size="sm" onClick={onAdd}>
          <Plus aria-hidden="true" />
          Connect Account
        </Button>
      }
    >
      {accounts.map((account) => (
        <div
          key={account.id}
          className={cn(
            "grid items-center gap-2 px-4 py-3 sm:px-5 transition-colors hover:bg-muted/40 sm:gap-4",
            ORGANIC_ACCOUNTS_GRID_CLASS,
          )}
        >
          <div className="text-sm font-medium text-foreground">
            {account.account_name}
            <span className="block text-xs text-muted-foreground">
              {account.account_id}
            </span>
          </div>
          <div>
            <PlatformBadge platform={account.platform} />
          </div>
          <div className="text-right text-sm text-foreground">
            {formatCompact(account.followers)}
          </div>
          <div>
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                account.is_active
                  ? "bg-status-done/10 text-status-done"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {account.is_active ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(account)}
            >
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit account</span>
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
