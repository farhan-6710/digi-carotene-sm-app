import axios from "axios";

import { API_URL } from "@/constants/API";

// Parts of the ad numbers, for the learning tabs and Pulse. The pages use adNumbersService

// Get the ad sets of one campaign, by name
export async function fetchAdsets(adAccountId, campaignId) {
  const res = await axios({
    url: API_URL.GET_ADSETS.url,
    method: API_URL.GET_ADSETS.type,
    params: { ad_account_id: adAccountId, campaign_id: campaignId },
  });
  return res.data;
}

// Get the ads of one ad set, by name
export async function fetchAds(adAccountId, adsetId) {
  const res = await axios({
    url: API_URL.GET_ADS.url,
    method: API_URL.GET_ADS.type,
    params: { ad_account_id: adAccountId, adset_id: adsetId },
  });
  return res.data;
}

// Get only the stored days of one campaign, newest first
export async function fetchCampaignDays(adAccountId, id) {
  const res = await axios({
    url: `${API_URL.GET_CAMPAIGN_DAYS.url}/${encodeURIComponent(id)}/days`,
    method: API_URL.GET_CAMPAIGN_DAYS.type,
    params: { ad_account_id: adAccountId },
  });
  return res.data;
}

// Get only the stored days of one ad set, newest first
export async function fetchAdsetDays(adAccountId, id) {
  const res = await axios({
    url: `${API_URL.GET_ADSET_DAYS.url}/${encodeURIComponent(id)}/days`,
    method: API_URL.GET_ADSET_DAYS.type,
    params: { ad_account_id: adAccountId },
  });
  return res.data;
}

// Get only the stored days of one ad, newest first
export async function fetchAdDays(adAccountId, id) {
  const res = await axios({
    url: `${API_URL.GET_AD_DAYS.url}/${encodeURIComponent(id)}/days`,
    method: API_URL.GET_AD_DAYS.type,
    params: { ad_account_id: adAccountId },
  });
  return res.data;
}
