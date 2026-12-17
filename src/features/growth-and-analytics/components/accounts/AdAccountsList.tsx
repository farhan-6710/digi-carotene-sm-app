import { Pencil, Plus } from "lucide-react";

import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { AdsPlatformBadge, MobileLabel } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { AdAccountsListProps } from "@/features/growth-and-analytics/types/accountComponents";
import { AD_ACCOUNTS_GRID_CLASS } from "@/features/growth-and-analytics/constants/accounts/accountsData";

export function AdAccountsList({
  accounts,
  isLoading = false,
  onAdd,
  onEdit,
}: AdAccountsListProps) {
  return (
    <DirectoryTable
      title="Ad Accounts"
      description="Connected Meta and Google ad accounts for paid campaign reporting."
      gridClass={AD_ACCOUNTS_GRID_CLASS}
      columns={[
        { label: "ACCOUNT" },
        { label: "PLATFORM" },
        { label: "CLIENT" },
        { label: "CURRENCY" },
        { label: "", align: "right" },
      ]}
      isLoading={isLoading}
      count={accounts.length}
      isEmpty={accounts.length === 0}
      emptyMessage="No ad accounts connected yet."
      headerAside={
        <Button onClick={onAdd} className="w-full sm:w-auto">
          <Plus className="size-4" />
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
            <MobileLabel>ACCOUNT</MobileLabel>
            {account.accountName}
            <span className="block font-mono text-xs text-muted-foreground">
              {account.adAccountId}
            </span>
          </div>
          <div>
            <MobileLabel>PLATFORM</MobileLabel>
            <AdsPlatformBadge platform={account.platform} />
          </div>
          <div className="text-sm font-medium text-foreground">
            <MobileLabel>CLIENT</MobileLabel>
            {account.clientName}
          </div>
          <div className="text-sm text-foreground">
            <MobileLabel>CURRENCY</MobileLabel>
            {account.currencyCode}
          </div>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(account)}
            >
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit ad account</span>
            </Button>
          </div>
        </div>
      ))}
    </DirectoryTable>
  );
}
