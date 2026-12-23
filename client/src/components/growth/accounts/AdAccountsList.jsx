import { Pencil, Plus } from "lucide-react";

import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlatformBadge } from "@/components/growth/shared/PlatformBadge";
import { AD_ACCOUNTS_GRID_CLASS } from "@/constants/growth/accounts/accounts";

// The connected ad accounts, with a button to connect one more
export function AdAccountsList({
  accounts,
  isLoading = false,
  onAdd,
  onEdit,
}) {
  return (
    <DataTable
      title="Ad Accounts"
      description="Connected Meta and Google ad accounts for paid campaign reporting."
      gridClass={AD_ACCOUNTS_GRID_CLASS}
      columns={[
        { label: "Account" },
        { label: "Platform" },
        { label: "Client" },
        { label: "Currency" },
        { label: "", align: "right" },
      ]}
      isLoading={isLoading}
      count={accounts.length}
      isEmpty={accounts.length === 0}
      emptyPicture="no-accounts"
      emptyMessage="No ad accounts connected yet."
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
            AD_ACCOUNTS_GRID_CLASS,
          )}
        >
          <div className="text-sm font-medium text-foreground">
            {account.account_name}
            <span className="block text-xs text-muted-foreground">
              {account.ad_account_id}
            </span>
          </div>
          <div>
            <PlatformBadge platform={account.platform} />
          </div>
          <div className="text-sm font-medium text-foreground">
            {account.client_name}
          </div>
          <div className="text-sm text-foreground">
            {account.currency_code}
          </div>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(account)}
            >
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit ad account</span>
            </Button>
          </div>
        </div>
      ))}
    </DataTable>
  );
}
