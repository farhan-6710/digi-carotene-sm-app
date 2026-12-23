import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { GrowthCampaignProfileCard } from "@/components/growth/detail/GrowthCampaignProfileCard";
import { GrowthDetailError } from "@/components/growth/detail/GrowthDetailError";
import { GrowthDetailPager } from "@/components/growth/detail/GrowthDetailPager";
import { CampaignDetailTabs } from "@/components/growth/learning/CampaignDetailTabs";
import { GrowthStaleDataBanner } from "@/components/growth/shared/GrowthStaleDataBanner";
import { GrowthRefetchButton } from "@/components/growth/shared/GrowthRefetchButton";
import { GrowthRefetchModal } from "@/components/growth/shared/GrowthRefetchModal";
import { useAdBreakdown } from "@/hooks/growth/campaigns/useAdBreakdown";
import { useAccountRefetch } from "@/hooks/growth/shared/useAccountRefetch";
import { useGrowthDateRange } from "@/hooks/growth/shared/useGrowthDateRange";
import { useGrowthPaths } from "@/hooks/growth/shared/useGrowthPaths";
import { useGrowthSelectedAdAccount } from "@/hooks/growth/shared/useGrowthSelectedAdAccount";
import { isSyncStale } from "@/utils/growth/shared/syncAge";
import { DetailPageSkeleton } from "@/components/shared/DetailPageSkeleton";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PageContent } from "@/components/layout/PageContent";
import { PageHeader } from "@/components/shared/PageHeader";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchCampaign } from "@/services/growth/adNumbersService";
import { buildGrowthCampaignDetailView } from "@/utils/growth/campaigns/growthCampaignDetail";

// One campaign, with its numbers in the chosen period
export function GrowthCampaignDetailPage() {
  const { buildCampaignAnalyticsPath, buildCampaignDetailPath } = useGrowthPaths();
  const { campaignId = "" } = useParams();
  const accounts = useGrowthSelectedAdAccount();
  const { accountId, activeAccount } = accounts;
  const { refetchAd, modalProps } = useAccountRefetch();
  const platform = activeAccount?.platform ?? "meta_ads";
  const [breakdowns, setBreakdowns] = useState([]);
  const { range, periodProps, periodLabel } = useGrowthDateRange();

  // Fetch every stored day once. Another period only filters them here
  const query = useQuery({
    queryKey: QUERY_KEYS.CAMPAIGN(accountId, campaignId),
    queryFn: () => fetchCampaign(accountId, campaignId),
    enabled: Boolean(accountId),
  });
  const page = query.data;
  const view = useMemo(
    () => (page && activeAccount ? buildGrowthCampaignDetailView(page, activeAccount, range) : null),
    [page, activeAccount, range],
  );
  const error = accounts.error ?? query.error?.message;
  const retry = accounts.error ? accounts.retry : () => void query.refetch();

  const breakdownNumbers = useAdBreakdown("campaign", campaignId, range, breakdowns);

  const back = { to: buildCampaignAnalyticsPath(accountId), label: "Back to campaign analytics" };

  if (accounts.isLoading || (accountId && query.isPending)) {
    return <DetailPageSkeleton back={back} />;
  }

  if (!view) {
    return (
      <GrowthDetailError
        back={back}
        entity="Campaign"
        message={error ?? "Campaign not found."}
        onRetry={error ? retry : undefined}
      />
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={view.campaign_name}
        back={back}
        actions={
          <>
            <GrowthDetailPager
              entity="campaign"
              previousHref={page.previous_id ? buildCampaignDetailPath(page.previous_id, accountId) : null}
              nextHref={page.next_id ? buildCampaignDetailPath(page.next_id, accountId) : null}
            />
            <GrowthRefetchButton disabled={modalProps.open} onClick={() => refetchAd(activeAccount)} />
            <PeriodPicker {...periodProps} />
          </>
        }
      />

      <CampaignDetailTabs campaignId={campaignId} adAccountId={accountId} active="overview" />

      <GrowthStaleDataBanner
        lastSyncedAt={activeAccount.last_synced_at}
        isStale={isSyncStale(activeAccount.last_synced_at)}
        onRefetch={() => refetchAd(activeAccount)}
        refetchDisabled={modalProps.open}
      />

      <GrowthRefetchModal {...modalProps} />

      {error ? <ErrorBanner message={error} onRetry={retry} /> : null}
      {breakdownNumbers.error ? (
        <ErrorBanner message={breakdownNumbers.error} onRetry={breakdownNumbers.retry} />
      ) : null}

      <GrowthCampaignProfileCard
        view={view}
        adAccountId={accountId}
        platform={platform}
        periodLabel={periodLabel}
        breakdowns={breakdowns}
        onBreakdownsChange={setBreakdowns}
        breakdownNumbers={breakdownNumbers}
      />
    </PageContent>
  );
}
