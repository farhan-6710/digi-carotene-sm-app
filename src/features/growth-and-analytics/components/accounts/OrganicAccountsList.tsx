import { Pencil, Plus } from "lucide-react";

import { DirectoryTable } from "@/shared/components/DirectoryTable";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { MobileLabel, PlatformBadge } from "@/features/growth-and-analytics/components/tables/tableBits";
import type { OrganicAccountsListProps } from "@/features/growth-and-analytics/types/accountComponents";
import { formatCompact } from "@/features/growth-and-analytics/utils/shared/formatters";
import { ORGANIC_ACCOUNTS_GRID_CLASS } from "@/features/growth-and-analytics/constants/accounts/accountsData";

export function OrganicAccountsList({
  accounts,
  isLoading = false,
  onAdd,
  onEdit,
}: OrganicAccountsListProps) {
  return (
    <DirectoryTable
      title="Organic Accounts"
      description="Connected Instagram and Facebook profiles for organic insights."
      gridClass={ORGANIC_ACCOUNTS_GRID_CLASS}
      columns={[
        { label: "ACCOUNT" },
        { label: "PLATFORM" },
        { label: "FOLLOWERS", align: "right" },
        { label: "STATUS" },
        { label: "", align: "right" },
      ]}
      isLoading={isLoading}
      count={accounts.length}
      isEmpty={accounts.length === 0}
      emptyMessage="No organic accounts connected yet."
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
            ORGANIC_ACCOUNTS_GRID_CLASS,
          )}
        >
          <div className="text-sm font-medium text-foreground">
            <MobileLabel>ACCOUNT</MobileLabel>
            {account.accountName}
            <span className="block font-mono text-xs text-muted-foreground">
              {account.accountId}
            </span>
          </div>
          <div>
            <MobileLabel>PLATFORM</MobileLabel>
            <PlatformBadge platform={account.platform} />
          </div>
          <div className="text-right font-mono text-sm text-foreground">
            <MobileLabel>FOLLOWERS</MobileLabel>
            {formatCompact(account.followers)}
          </div>
          <div>
            <MobileLabel>STATUS</MobileLabel>
            <span
              className={cn(
                "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                account.isActive
                  ? "bg-status-posted/15 text-status-posted"
                  : "bg-muted text-muted-foreground",
              )}
            >
              {account.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-lg text-muted-foreground hover:text-foreground"
              onClick={() => onEdit(account)}
            >
              <Pencil className="size-3.5" />
              <span className="sr-only">Edit account</span>
            </Button>
          </div>
        </div>
      ))}
    </DirectoryTable>
  );
}
