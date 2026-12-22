import { useCallback, useMemo } from "react";

import {
  CAMPAIGN_BREAKDOWN_META_PARAM,
  EMPTY_DEMOGRAPHIC_VIEW,
} from "@/features/growth-and-analytics/constants/campaigns/campaignDemographicBreakdown";
import { useGrowthSelectedAdAccount } from "@/features/growth-and-analytics/hooks/shared/useGrowthSelectedAdAccount";
import {
  orderBreakdowns,
  resolveMetaInsightRange,
} from "@/features/growth-and-analytics/utils/campaigns/breakdownQuery";
import { fetchAdBreakdownTableView } from "@/services/growth/adBreakdownViewService";
import { useFetch } from "@/shared/hooks/useFetch";

export function useGrowthAdEntityBreakdown(scope, range, breakdowns) {
  const { activeAccount, accountId } = useGrowthSelectedAdAccount();

  const metaRange = useMemo(() => resolveMetaInsightRange(range), [range]);
  const ordered = useMemo(() => orderBreakdowns(breakdowns), [breakdowns]);
  const breakdownKey = ordered.join(",");
  const metaBreakdownParam = ordered
    .map((item) => CAMPAIGN_BREAKDOWN_META_PARAM[item])
    .join(",");

  const load = useCallback(async () => {
    if (!breakdownKey || !scope.id || !accountId || !activeAccount) {
      return EMPTY_DEMOGRAPHIC_VIEW;
    }

    // Age / gender / placement insights are Meta Marketing API only.
    if (activeAccount.platform === "google_ads") {
      return EMPTY_DEMOGRAPHIC_VIEW;
    }

    return fetchAdBreakdownTableView(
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

export function useGrowthCampaignDemographicBreakdown(campaignId, range, breakdowns) {
  const scope = useMemo(
    () => ({ level: "campaign", id: campaignId }),
    [campaignId],
  );

  return useGrowthAdEntityBreakdown(scope, range, breakdowns);
}
