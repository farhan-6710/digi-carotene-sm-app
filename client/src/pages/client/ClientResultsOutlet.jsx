import { Navigate, Outlet, useLocation } from "react-router";

import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import {
  CLIENT_RESULTS_ADS_PATH,
  CLIENT_RESULTS_PATH,
  CLIENT_RESULTS_POSTS_PATH,
} from "@/constants/routes/clientPortalRoutes";

// The Results pages of the client portal. Sends the client to the overview when a page needs an account they do not have
export function ClientResultsOutlet() {
  const { pathname } = useLocation();
  const { hasOrganic, hasAds, isLoading, error, retry } = useClientGrowthAccounts();

  if (isLoading) {
    return <DetailPageSkeleton />;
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

  return (
    <>
      {/* Space for the button of Pulse, so it never hides the end of a page */}
      <div className="pb-20 md:pb-16">
        <Outlet />
      </div>
      <AssistantLauncher />
    </>
  );
}
