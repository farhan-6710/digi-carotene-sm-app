import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the member's own to-dos
export const TODOS_API = {
  GET_TODOS: { url: `${BASE}/todos`, type: REQUEST_TYPE.GET },
  CREATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.POST },
  UPDATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.PUT },
  DELETE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.DELETE },
};
