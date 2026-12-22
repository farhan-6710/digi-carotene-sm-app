import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for Growth: the connected accounts and the stored numbers of campaigns, ad sets and ads.
// Every address with numbers needs ?ad_account_id=
export const GROWTH_API = {
  // Accounts
  GET_ORGANIC_ACCOUNTS: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.GET },
  UPDATE_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.PUT },
  DELETE_ORGANIC_ACCOUNT: { url: `${BASE}/growth/organic-accounts`, type: REQUEST_TYPE.DELETE },
  GET_AD_ACCOUNTS: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.GET },
  UPDATE_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.PUT },
  DELETE_AD_ACCOUNT: { url: `${BASE}/growth/ad-accounts`, type: REQUEST_TYPE.DELETE },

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
