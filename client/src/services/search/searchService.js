import axios from "axios";

import { API_URL } from "@/constants/API";

// Search tasks, people, projects, clients and leads: { tasks, people, projects, clients, leads }
export async function fetchSearchResults(term) {
  const res = await axios({ url: API_URL.SEARCH.url, method: API_URL.SEARCH.type, params: { q: term } });
  return res.data;
}
