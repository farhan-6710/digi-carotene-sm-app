import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { useResultsPaths } from "@/hooks/results/shared/useResultsPaths";
import { buttonVariants } from "@/utils/shared/buttonVariants";

const TEXTS = {
  social: {
    title: "No account connected yet",
    description: "Connect an Instagram account or a Facebook Page to see its numbers.",
  },
  ads: {
    title: "No ad account connected yet",
    description: "Connect an ad account to see how the ads do.",
  },
};

// Shown when no account is connected yet, with a link to connect one for who may do that. kind: "social" or "ads"
export function NoAccountsYet({ kind }) {
  const { canManageAccounts, connectedAccountsPath } = useResultsPaths();
  const { title, description } = TEXTS[kind];

  return (
    <FadeIn className="flex min-h-[40vh] flex-col items-center justify-center gap-4 card-surface px-6 py-16 text-center">
      <Illustration name="no-accounts" />
      <div className="max-w-md space-y-2">
        <h2 className="section-title text-foreground">
          {title}
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {canManageAccounts ? description : "Ask your agency team to connect your account."}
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
