import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for Growth: the connected accounts, the Instagram numbers, the stored numbers of campaigns, ad sets and ads,
// and what those are judged by. Every address with ad numbers needs ?ad_account_id=
export const GROWTH_API = {
  // Accounts. SYNC is the Refetch button, below the address of one account
  GET_ORGANIC_ACCOUNTS: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.GET },
  CONNECT_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.POST },
  SYNC_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.POST },
  UPDATE_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.PUT },
  DELETE_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.DELETE },
  GET_AD_ACCOUNTS: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.GET },
  CONNECT_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.POST },
  SYNC_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.POST },
  UPDATE_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.PUT },
  DELETE_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.DELETE },

  // Instagram
  GET_INSTAGRAM_PROFILES: { url: `${BASE}/growth/instagram-profiles`, type: REQUEST_TYPE.GET },
  GET_INSTAGRAM_POSTS: { url: `${BASE}/growth/instagram-posts`, type: REQUEST_TYPE.GET },
  GET_INSTAGRAM_POST: { url: `${BASE}/growth/instagram-posts`, type: REQUEST_TYPE.GET },
  GET_INSTAGRAM_FOLLOWERS: { url: `${BASE}/growth/instagram-followers`, type: REQUEST_TYPE.GET },

  // Asked from Meta each time, below the address of one account, campaign, ad set or ad
  GET_FACEBOOK_NUMBERS: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.GET },
  GET_CAMPAIGN_BREAKDOWN: { url: `${BASE}/growth/campaigns`, type: REQUEST_TYPE.GET },
  GET_ADSET_BREAKDOWN: { url: `${BASE}/growth/adsets`, type: REQUEST_TYPE.GET },
  GET_AD_BREAKDOWN: { url: `${BASE}/growth/ads`, type: REQUEST_TYPE.GET },

  // Learning. The status and "new best" of a benchmark are below its own address
  GET_CAMPAIGN_LEARNING: { url: `${BASE}/growth/campaigns`, type: REQUEST_TYPE.GET },
  GET_ADSET_LEARNING: { url: `${BASE}/growth/adsets`, type: REQUEST_TYPE.GET },
  GET_AD_LEARNING: { url: `${BASE}/growth/ads`, type: REQUEST_TYPE.GET },
  CREATE_KPI_SETTINGS: { url: `${BASE}/growth/kpi-settings`, type: REQUEST_TYPE.POST },
  GET_ACTIVE_BENCHMARKS: { url: `${BASE}/growth/active-benchmarks`, type: REQUEST_TYPE.GET },
  GET_BENCHMARKS: { url: `${BASE}/growth/benchmarks`, type: REQUEST_TYPE.GET },
  CREATE_BENCHMARK: { url: `${BASE}/growth/benchmarks`, type: REQUEST_TYPE.POST },
  UPDATE_BENCHMARK_STATUS: { url: `${BASE}/growth/benchmarks`, type: REQUEST_TYPE.PUT },
  DISMISS_NEW_BEST: { url: `${BASE}/growth/benchmarks`, type: REQUEST_TYPE.PUT },

  // Ad numbers
  GET_CAMPAIGNS: { url: `${BASE}/growth/campaigns`, type: REQUEST_TYPE.GET },
  GET_CAMPAIGN: { url: `${BASE}/growth/campaigns`, type: REQUEST_TYPE.GET },
  GET_CAMPAIGN_DAYS: { url: `${BASE}/growth/campaigns`, type: REQUEST_TYPE.GET },
  GET_ADSETS: { url: `${BASE}/growth/adsets`, type: REQUEST_TYPE.GET },
  GET_ADSET: { url: `${BASE}/growth/adsets`, type: REQUEST_TYPE.GET },
  GET_ADSET_DAYS: { url: `${BASE}/growth/adsets`, type: REQUEST_TYPE.GET },
  GET_ADS: { url: `${BASE}/growth/ads`, type: REQUEST_TYPE.GET },
  GET_AD: { url: `${BASE}/growth/ads`, type: REQUEST_TYPE.GET },
  GET_AD_DAYS: { url: `${BASE}/growth/ads`, type: REQUEST_TYPE.GET },
};
