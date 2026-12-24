import axios from "axios";

import { API_URL } from "@/constants/API";

// What the learning tabs show: the days, and the active and the waiting benchmark

// Get the learning tab of a campaign. Null when nothing is stored or the user may not see it
export async function fetchCampaignLearning(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_CAMPAIGN_LEARNING.url}/${encodeURIComponent(id)}/learning`,
      method: API_URL.GET_CAMPAIGN_LEARNING.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the learning tab of an ad set. Null when nothing is stored or the user may not see it
export async function fetchAdsetLearning(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_ADSET_LEARNING.url}/${encodeURIComponent(id)}/learning`,
      method: API_URL.GET_ADSET_LEARNING.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the learning tab of an ad. Null when nothing is stored or the user may not see it
export async function fetchAdLearning(adAccountId, id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_AD_LEARNING.url}/${encodeURIComponent(id)}/learning`,
      method: API_URL.GET_AD_LEARNING.type,
      params: { ad_account_id: adAccountId },
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}
