import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for share links. Opening one needs no login
export const SHARE_API = {
  GET_SHARED_PROJECT: { url: `${BASE}/share/projects`, type: REQUEST_TYPE.GET },
  GET_SHARED_PLAN: { url: `${BASE}/share/plans`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT_SHARE_LINK: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.POST },
  CREATE_PLAN_SHARE_LINK: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
};
