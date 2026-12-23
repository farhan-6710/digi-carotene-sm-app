import { Link2 } from "lucide-react";
import { Link } from "react-router";

import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { buttonVariants } from "@/utils/shared/shadcn";
import { cn } from "@/lib/utils";

// Shown when no account is connected yet, with a link to connect one for who may do that
export function GrowthNoAccountsEmpty({
  accountKind = "organic",
}) {
  const { canManageAccounts, connectedAccountsPath } = useGrowthPaths();

  const title =
    accountKind === "ads"
      ? "No ad accounts connected"
      : "No accounts connected";

  const description = canManageAccounts
    ? accountKind === "ads"
      ? "Please connect an ad account under Settings, Connected accounts, to see your ads."
      : "Please connect an account under Settings, Connected accounts, to see its numbers."
    : "No accounts are linked yet. Ask your agency team to connect an account.";

  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground">
        <Link2 className="size-5" aria-hidden="true" />
      </div>
      <div className="max-w-md space-y-2">
        <h2 className="section-title text-foreground">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      {canManageAccounts ? (
        <Link
          to={connectedAccountsPath}
          className={cn(buttonVariants(), "rounded-full")}
        >
          Connected accounts
        </Link>
      ) : null}
    </div>
  );
}
