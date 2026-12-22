import { Navigate, Outlet, useLocation } from "react-router";

import { useClientGrowthAccounts } from "@/hooks/client-portal/useClientGrowthAccounts";
import { AssistantLauncher } from "@/components/assistant/AssistantLauncher";
import { DetailPageLoading } from "@/components/shared/DetailPageLoading";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { CLIENT_GROWTH_BASE_PATH } from "@/constants/routes/clientPortalRoutes";

/** Gates client Growth routes: redirects when the needed account type is missing. */
export function ClientGrowthOutlet() {
  const { pathname } = useLocation();
  const { hasOrganic, hasAds, isLoading, error } = useClientGrowthAccounts();

  if (isLoading) {
    return <DetailPageLoading />;
  }

  // Without the account list the gates below would guess, so stop here.
  if (error) {
    return (
      <PageContent>
        <ErrorBanner message={error} />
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
