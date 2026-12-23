import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// The search in the header of the team portal
export const SEARCH_API = {
  SEARCH: { url: `${BASE}/search`, type: REQUEST_TYPE.GET },
};
