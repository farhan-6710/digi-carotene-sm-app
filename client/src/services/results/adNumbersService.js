import axios from "axios";

import { API_URL } from "@/constants/API";

// The stored numbers of campaigns, ad sets and ads. Meta and Google make their ids, so an id can be any text

// Get the days of all campaigns of an ad account, oldest first. Without a period: every stored day
export async function fetchCampaigns(adAccountId, { from, to } = {}) {
  const res = await axios({
    url: API_URL.GET_CAMPAIGNS.url,
    method: API_URL.GET_CAMPAIGNS.type,
    params: { ad_account_id: adAccountId, from, to },
  });
  return res.data;
}

// Get everything on the page of one campaign. Null when it does not exist or the user may not see it
export async function fetchCampaign(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_CAMPAIGN.url}/${encodeURIComponent(id)}`,
      method: API_URL.GET_CAMPAIGN.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get everything on the page of one ad set. Null when it does not exist or the user may not see it
export async function fetchAdset(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_ADSET.url}/${encodeURIComponent(id)}`,
      method: API_URL.GET_ADSET.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get everything on the page of one ad. Null when it does not exist or the user may not see it
export async function fetchAd(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_AD.url}/${encodeURIComponent(id)}`,
      method: API_URL.GET_AD.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}
