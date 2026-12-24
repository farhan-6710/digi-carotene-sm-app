import { Link } from "react-router";

import { FadeIn } from "@/components/shared/FadeIn";
import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";

// In place of the preview: no client is chosen yet, or the client has no connected account
export function ReportEmpty({ client }) {
  const { canManageAccounts, connectedAccountsPath } = useGrowthPaths();

  return (
    <FadeIn as="section" aria-label="What is in the report" className="flex min-h-80 flex-col items-center justify-center gap-3 raised-card px-4 py-10 text-center">
      <Illustration name={client ? "no-accounts" : "no-files"} />
      <h2 className="section-title">{client ? "No connected account" : "Choose a client"}</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        {client
          ? `${client.name} has no Instagram, Facebook or ad account here, so there are no numbers to report.`
          : "You then see what is in the report, and can download it or send it by email."}
      </p>
      {client && canManageAccounts ? (
        <Button asChild>
          <Link to={connectedAccountsPath}>Connect an account</Link>
        </Button>
      ) : null}
    </FadeIn>
  );
}
