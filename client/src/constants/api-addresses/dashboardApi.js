import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the Dashboard
export const DASHBOARD_API = {
  GET_TODAYS_POSTS: { url: `${BASE}/today/posts`, type: REQUEST_TYPE.GET },
  GET_TODAYS_PLANS: { url: `${BASE}/today/plans`, type: REQUEST_TYPE.GET },
  GET_TODAYS_SHOOTS: { url: `${BASE}/today/shoots`, type: REQUEST_TYPE.GET },
};
