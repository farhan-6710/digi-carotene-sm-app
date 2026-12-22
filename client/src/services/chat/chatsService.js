import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the lists of the chat window: { projects, tasks, mentions }, each newest first
export async function fetchChats() {
  const res = await axios({ url: API_URL.GET_CHATS.url, method: API_URL.GET_CHATS.type });
  return res.data;
}
