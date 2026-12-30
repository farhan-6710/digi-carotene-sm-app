import axios from "axios";

import { API_URL } from "@/constants/API";

// The stored numbers of Instagram. Connecting and Refetch save them

// Get the Instagram profiles behind the connected accounts
export async function fetchInstagramProfiles() {
  const res = await axios({
    url: API_URL.GET_INSTAGRAM_PROFILES.url,
    method: API_URL.GET_INSTAGRAM_PROFILES.type,
  });
  return res.data;
}

// Get the posts of a profile, newest first. Without a period: every stored post
export async function fetchInstagramPosts(profileId, { from, to } = {}) {
  const res = await axios({
    url: API_URL.GET_INSTAGRAM_POSTS.url,
    method: API_URL.GET_INSTAGRAM_POSTS.type,
    params: { profile_id: profileId, from, to },
  });
  return res.data;
}

// Get everything on the page of one post. Null when it does not exist or the user may not see it
export async function fetchInstagramPost(id) {
  try {
    const res = await axios({
      url: `${API_URL.GET_INSTAGRAM_POST.url}/${encodeURIComponent(id)}`,
      method: API_URL.GET_INSTAGRAM_POST.type,
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the followers a profile gained on each day, oldest first
export async function fetchInstagramFollowers(profileId, { from, to } = {}) {
  const res = await axios({
    url: API_URL.GET_INSTAGRAM_FOLLOWERS.url,
    method: API_URL.GET_INSTAGRAM_FOLLOWERS.type,
    params: { profile_id: profileId, from, to },
  });
  return res.data;
}
