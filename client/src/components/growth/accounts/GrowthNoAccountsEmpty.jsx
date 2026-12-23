import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { buttonVariants } from "@/utils/shared/shadcn";

// Shown when no account is connected yet, with a link to connect one for who may do that
export function GrowthNoAccountsEmpty({
  accountKind = "organic",
}) {
  const { canManageAccounts, connectedAccountsPath } = useGrowthPaths();

  const title =
    accountKind === "ads"
      ? "No ad account connected yet"
      : "No account connected yet";

  const description = canManageAccounts
    ? accountKind === "ads"
      ? "Connect an ad account to see how the ads do."
      : "Connect an Instagram account or a Facebook Page to see its numbers."
    : "Ask your agency team to connect your account.";

  return (
    <FadeIn className="flex min-h-[40vh] flex-col items-center justify-center gap-4 raised-card px-6 py-16 text-center">
      <Illustration name="no-accounts" />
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
          className={buttonVariants()}
        >
          Connected accounts
        </Link>
      ) : null}
    </FadeIn>
  );
}
