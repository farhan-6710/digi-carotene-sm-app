import { Navigate, Outlet, useLocation } from "react-router";

import { useClientGrowthAccounts } from "@/features/client-portal/hooks/useClientGrowthAccounts";
import { AssistantLauncher } from "@/features/growth-and-analytics/assistant/components/AssistantLauncher";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { CLIENT_GROWTH_BASE_PATH } from "@/features/client-portal/constants/routes";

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
