import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the posts of today, the older ones that are still not posted, and those with suggested changes
export async function fetchTodaysPosts() {
  const res = await axios({ url: API_URL.GET_TODAYS_POSTS.url, method: API_URL.GET_TODAYS_POSTS.type });
  return res.data;
}

// Get the production plans with open contents or a shoot that is still to come
export async function fetchTodaysPlans() {
  const res = await axios({ url: API_URL.GET_TODAYS_PLANS.url, method: API_URL.GET_TODAYS_PLANS.type });
  return res.data;
}

// Get the shoots of today
export async function fetchTodaysShoots() {
  const res = await axios({ url: API_URL.GET_TODAYS_SHOOTS.url, method: API_URL.GET_TODAYS_SHOOTS.type });
  return res.data;
}
