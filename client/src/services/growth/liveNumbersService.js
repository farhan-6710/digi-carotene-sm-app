import axios from "axios";

import { API_URL } from "@/constants/API";

// Numbers that are not stored: the server asks Meta each time

const BREAKDOWN_API = {
  campaign: API_URL.GET_CAMPAIGN_BREAKDOWN,
  adset: API_URL.GET_ADSET_BREAKDOWN,
  ad: API_URL.GET_AD_BREAKDOWN,
};

// Get the numbers of a campaign, ad set or ad by age, gender or placement. `breakdowns` is such as "age,gender"
export async function fetchAdBreakdown(adAccountId, level, itemId, breakdowns, { from, to }) {
  const res = await axios({
    url: `${BREAKDOWN_API[level].url}/${itemId}/breakdown`,
    method: BREAKDOWN_API[level].type,
    params: { ad_account_id: adAccountId, breakdowns, from, to },
  });
  return res.data;
}

// Get the daily numbers and the posts of a Facebook Page
export async function fetchFacebookNumbers(accountId, { from, to }) {
  const res = await axios({
    url: `${API_URL.GET_FACEBOOK_NUMBERS.url}/${accountId}/facebook-numbers`,
    method: API_URL.GET_FACEBOOK_NUMBERS.type,
    params: { from, to },
  });
  return res.data;
}
