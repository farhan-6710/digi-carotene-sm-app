import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the organisation: the agency that the signed-in person belongs to
export const ORGANISATION_API = {
  CREATE_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.POST },
  GET_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.GET },
  UPDATE_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.PUT },
  DELETE_ORGANISATION: { url: `${BASE}/organisation`, type: REQUEST_TYPE.DELETE },
  UPDATE_ORGANISATION_LOGO: { url: `${BASE}/organisation/logo`, type: REQUEST_TYPE.PUT },
  DELETE_ORGANISATION_LOGO: { url: `${BASE}/organisation/logo`, type: REQUEST_TYPE.DELETE },
  GET_ORGANISATION_KEYS: { url: `${BASE}/organisation/keys`, type: REQUEST_TYPE.GET },
  UPDATE_ORGANISATION_KEYS: { url: `${BASE}/organisation/keys`, type: REQUEST_TYPE.PUT },

  // All organisations, only for the owner of the app
  GET_ORGANISATIONS: { url: `${BASE}/organisations`, type: REQUEST_TYPE.GET },
  UPDATE_ORGANISATION_STATUS: { url: (id) => `${BASE}/organisations/${id}/status`, type: REQUEST_TYPE.PUT },
};
