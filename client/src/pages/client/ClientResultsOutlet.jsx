import { Navigate, useLocation } from "react-router";

import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import {
  CLIENT_RESULTS_ADS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_RESULTS_POSTS_PATH,
} from "@/constants/routes/clientPortalRoutes";
import { PagesWithPulse } from "@/pages/growth/PagesWithPulse";

// The Results pages of the client portal. Sends the client to the overview when a page needs an account they do not have
export function ClientResultsOutlet() {
  const { pathname } = useLocation();
  const { hasOrganic, hasAds, isLoading, error, retry } = useClientGrowthAccounts();

  if (isLoading) {
    return <DetailPageSkeleton hasFacts={false} hasNumbers />;
  }

  // Without the account list the checks below would guess, so stop here.
  if (error) {
    return (
      <PageContent>
        <ErrorBanner message={error} onRetry={retry} />
      </PageContent>
    );
  }

  // Only organic accounts → keep paid routes off the client portal.
  if (!hasOrganic && hasAds && pathname.startsWith(CLIENT_RESULTS_POSTS_PATH)) {
    return <Navigate to={CLIENT_RESULTS_PATH} replace />;
  }

  // Only ad accounts → keep organic content routes off.
  if (!hasAds && hasOrganic && pathname.startsWith(CLIENT_RESULTS_ADS_PATH)) {
    return <Navigate to={CLIENT_RESULTS_PATH} replace />;
  }

  return <PagesWithPulse />;
}
