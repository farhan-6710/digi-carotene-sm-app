import { useState } from "react";
import { useSearchParams } from "react-router";

import { ALL, CAMPAIGN_RESULT_OPTIONS, CAMPAIGN_STATUS_OPTIONS } from "@/constants/results/campaigns/campaignTables";
import { useClearUrlParams } from "@/hooks/shared/useClearUrlParams";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { withUrlParams } from "@/utils/shared/urlParams";

const STATUSES = CAMPAIGN_STATUS_OPTIONS.map((option) => option.value);
const RESULTS = CAMPAIGN_RESULT_OPTIONS.map((option) => option.value);
const PARAMS = ["status", "result"];

// The search and the filters of the campaigns. The filters are in the address, so a number card can set them
export function useCampaignFilters() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useUrlParam("status", ALL, STATUSES);
  const [result, setResult] = useUrlParam("result", ALL, RESULTS);
  const clearFilters = useClearUrlParams(PARAMS);

  // The card of the campaigns that need attention sets both filters, or clears them when they are set
  const showsAttention = status === "Active" && result === "off_track";
  const attentionParams = showsAttention ? { status: "", result: "" } : { status: "Active", result: "off_track" };

  return {
    search,
    setSearch,
    status,
    setStatus,
    result,
    setResult,
    clearFilters,
    showsAttention,
    attentionHref: `?${withUrlParams(searchParams, attentionParams)}`,
  };
}
