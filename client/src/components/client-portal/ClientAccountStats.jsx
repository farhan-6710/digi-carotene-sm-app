import { AccountStatsGrid } from "@/components/account/AccountStatsGrid";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { useClientStatCards } from "@/hooks/client-portal/useClientStatCards";

// The numbers of the client on the account page, the same as on the dashboard
export function ClientAccountStats({ clientId }) {
  const { cards, isLoading, error, reload } = useClientStatCards(clientId);

  if (isLoading) {
    return (
      <LoadingSkeleton>
        <AccountStatsGrid stats={cards} />
      </LoadingSkeleton>
    );
  }

  return (
    <>
      {error ? <ErrorBanner message={error} onRetry={reload} /> : null}
      <AccountStatsGrid stats={cards} />
    </>
  );
}
