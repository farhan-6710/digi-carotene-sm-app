import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the organisation: the agency that the signed-in person belongs to
export const ORGANISATION_API = {
  CREATE_ORGANISATION: { url: `${BASE}/organisations`, type: REQUEST_TYPE.POST },
  GET_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.GET },
  UPDATE_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.PUT },
};
