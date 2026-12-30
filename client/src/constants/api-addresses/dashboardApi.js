import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the Dashboard
export const DASHBOARD_API = {
  GET_TODAYS_POSTS: { url: `${BASE}/dashboard/posts`, type: REQUEST_TYPE.GET },
  GET_TODAYS_PLANS: { url: `${BASE}/dashboard/plans`, type: REQUEST_TYPE.GET },
  GET_TODAYS_SHOOTS: { url: `${BASE}/dashboard/shoots`, type: REQUEST_TYPE.GET },
};
