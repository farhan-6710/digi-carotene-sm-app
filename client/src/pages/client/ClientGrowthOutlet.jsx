import { Navigate, Outlet, useLocation } from "react-router";

import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { CLIENT_GROWTH_BASE_PATH } from "@/constants/routes/clientPortalRoutes";

// The Growth pages of the client portal. Sends the client to the overview when a page needs an account they do not have
export function ClientGrowthOutlet() {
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

  const onContentPerformance = pathname.includes("/content-performance");
  const onCampaigns = pathname.includes("/campaigns");

  // Only organic accounts → keep paid routes off the client portal.
  if (!hasOrganic && hasAds && onContentPerformance) {
    return <Navigate to={CLIENT_GROWTH_BASE_PATH} replace />;
  }

  // Only ad accounts → keep organic content routes off.
  if (!hasAds && hasOrganic && onCampaigns) {
    return <Navigate to={CLIENT_GROWTH_BASE_PATH} replace />;
  }

  // Each child page owns its heading (Dashboard, Content Performance, etc.).
  return (
    <>
      <Outlet />
      <AssistantLauncher />
    </>
  );
}
