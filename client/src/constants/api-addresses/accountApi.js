import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for login, passwords and the profile
export const ACCOUNT_API = {
  // Login
  LOGIN: { url: `${BASE}/auth/login`, type: REQUEST_TYPE.POST },
  SIGNUP: { url: `${BASE}/auth/signup`, type: REQUEST_TYPE.POST },
  START_GOOGLE_LOGIN: { url: `${BASE}/auth/google`, type: REQUEST_TYPE.POST },
  EXCHANGE_CODE: { url: `${BASE}/auth/exchange`, type: REQUEST_TYPE.POST },
  REFRESH_SESSION: { url: `${BASE}/auth/refresh`, type: REQUEST_TYPE.POST },
  LOGOUT: { url: `${BASE}/auth/logout`, type: REQUEST_TYPE.POST },
  GET_USER: { url: `${BASE}/auth/user`, type: REQUEST_TYPE.GET },
  SEND_INVITE: { url: `${BASE}/auth/invite`, type: REQUEST_TYPE.POST },

  // Password
  REQUEST_PASSWORD_RESET: { url: `${BASE}/auth/password-reset`, type: REQUEST_TYPE.POST },
  UPDATE_PASSWORD: { url: `${BASE}/auth/password`, type: REQUEST_TYPE.PUT },
  REMOVE_PASSWORD: { url: `${BASE}/auth/password`, type: REQUEST_TYPE.DELETE },

  // Profile
  GET_PROFILE: { url: `${BASE}/profile`, type: REQUEST_TYPE.GET },
};
