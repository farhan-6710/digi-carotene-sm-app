import { useCallback, useMemo } from "react";

import {
  CAMPAIGN_BREAKDOWN_META_PARAM,
  EMPTY_DEMOGRAPHIC_VIEW,
} from "@/features/growth-and-analytics/constants/campaigns/campaignDemographicBreakdown";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import type {
  CampaignDemographicTableView,
  DemographicBreakdown,
} from "@/features/growth-and-analytics/types/demographics";
import type { GrowthDateRange } from "@/features/growth-and-analytics/types/types";
import {
  orderBreakdowns,
  resolveMetaInsightRange,
} from "@/features/growth-and-analytics/utils/campaigns/breakdownQuery";
import { fetchAdBreakdownTableView } from "@/services/growth/adBreakdownViewService";
import { type AdBreakdownScope } from "@/services/growth/metaAdBreakdownService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useGrowthAdEntityBreakdown(
  scope: AdBreakdownScope,
  range: GrowthDateRange,
  breakdowns: DemographicBreakdown[],
) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const metaRange = useMemo(() => resolveMetaInsightRange(range), [range]);
  const ordered = useMemo(() => orderBreakdowns(breakdowns), [breakdowns]);
  const breakdownKey = ordered.join(",");
  const metaBreakdownParam = ordered
    .map((item) => CAMPAIGN_BREAKDOWN_META_PARAM[item])
    .join(",");

  const load = useCallback(async (): Promise<CampaignDemographicTableView> => {
    if (!breakdownKey || !scope.id || !accountId || !activeAccount) {
      return EMPTY_DEMOGRAPHIC_VIEW;
    }

    // Age / gender / placement insights are Meta Marketing API only.
    if (activeAccount.platform === "google_ads") {
      return EMPTY_DEMOGRAPHIC_VIEW;
    }

    return fetchAdBreakdownTableView(
      accountId,
      activeAccount.adAccountId,
      metaRange,
      scope,
      ordered,
      breakdownKey,
      metaBreakdownParam,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `ordered` is rebuilt each render; `breakdownKey` is its stable form
  }, [scope, accountId, activeAccount, metaRange, breakdownKey]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY_DEMOGRAPHIC_VIEW);

  return {
    view: data ?? EMPTY_DEMOGRAPHIC_VIEW,
    isLoading: breakdownKey ? isLoading : false,
    error,
    reload,
  };
}

export function useGrowthCampaignDemographicBreakdown(
  campaignId: string,
  range: GrowthDateRange,
  breakdowns: DemographicBreakdown[],
) {
  const scope = useMemo<AdBreakdownScope>(
    () => ({ level: "campaign", id: campaignId }),
    [campaignId],
  );

  return useGrowthAdEntityBreakdown(scope, range, breakdowns);
}
