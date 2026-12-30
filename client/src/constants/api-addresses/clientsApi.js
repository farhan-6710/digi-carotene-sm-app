import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for clients
export const CLIENTS_API = {
  GET_CLIENTS: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT_HISTORY: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  CREATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.POST },
  INVITE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.POST },
  UPDATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.PUT },
  DELETE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.DELETE },
};
