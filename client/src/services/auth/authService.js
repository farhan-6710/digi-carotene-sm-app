import axios from "axios";

import { API_URL } from "@/constants/API";

// A sleeping server needs up to a minute to wake up
const RENEW_TIMEOUT_MS = 90_000;
const LOGOUT_TIMEOUT_MS = 10_000;

// Sign in with email and password
export async function login(data) {
  const res = await axios({ url: API_URL.LOGIN.url, method: API_URL.LOGIN.type, data });
  return res.data;
}

// Create an account
export async function signup(data) {
  const res = await axios({ url: API_URL.SIGNUP.url, method: API_URL.SIGNUP.type, data });
  return res.data;
}

// Get the address of Google's sign-in page
export async function startGoogleLogin(data) {
  const res = await axios({ url: API_URL.START_GOOGLE_LOGIN.url, method: API_URL.START_GOOGLE_LOGIN.type, data });
  return res.data;
}

// Trade the code from Google for a session
export async function exchangeCode(data) {
  const res = await axios({ url: API_URL.EXCHANGE_CODE.url, method: API_URL.EXCHANGE_CODE.type, data });
  return res.data;
}

// Get a new session from a refresh token. Every tab waits for it, so it may not hang forever
export async function refreshSession(data) {
  const res = await axios({
    url: API_URL.REFRESH_SESSION.url,
    method: API_URL.REFRESH_SESSION.type,
    data,
    timeout: RENEW_TIMEOUT_MS,
  });
  return res.data;
}

// Sign out on every device
export async function logout() {
  const res = await axios({ url: API_URL.LOGOUT.url, method: API_URL.LOGOUT.type, timeout: LOGOUT_TIMEOUT_MS });
  return res.data;
}

// Get the signed-in user as Supabase knows them now
export async function fetchUser() {
  const res = await axios({ url: API_URL.GET_USER.url, method: API_URL.GET_USER.type });
  return res.data;
}

// Email a client a sign-in link for the portal
export async function sendInvite(data) {
  const res = await axios({ url: API_URL.SEND_INVITE.url, method: API_URL.SEND_INVITE.type, data });
  return res.data;
}
