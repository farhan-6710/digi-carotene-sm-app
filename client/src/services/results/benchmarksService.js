import axios from "axios";

import { API_URL } from "@/constants/API";

// The targets of campaigns and ad sets. `level` is "campaign" or "adset", and the item is that campaign or ad set

// Get every benchmark of one campaign or ad set, newest first
export async function fetchBenchmarks(adAccountId, level, itemId) {
  const res = await axios({
    url: API_URL.GET_BENCHMARKS.url,
    method: API_URL.GET_BENCHMARKS.type,
    params: { ad_account_id: adAccountId, level, item_id: itemId },
  });
  return res.data;
}

// Get the active benchmarks of all campaigns of an ad account
export async function fetchActiveBenchmarks(adAccountId) {
  const res = await axios({
    url: API_URL.GET_ACTIVE_BENCHMARKS.url,
    method: API_URL.GET_ACTIVE_BENCHMARKS.type,
    params: { ad_account_id: adAccountId },
  });
  return res.data;
}

// Save a new benchmark. The server answers with its status: "active", or "pending" when it needs approval
export async function createBenchmark(data) {
  const res = await axios({
    url: API_URL.CREATE_BENCHMARK.url,
    method: API_URL.CREATE_BENCHMARK.type,
    data,
  });
  return res.data;
}

// Approve ("active") or reject ("rejected") a benchmark that waits
export async function updateBenchmarkStatus(id, level, status) {
  const res = await axios({
    url: `${API_URL.UPDATE_BENCHMARK_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_BENCHMARK_STATUS.type,
    data: { level, status },
  });
  return res.data;
}

// Hide "New best" of the active benchmark for 14 days
export async function dismissNewBest(id, level) {
  const res = await axios({
    url: `${API_URL.DISMISS_NEW_BEST.url}/${id}/new-best-dismissal`,
    method: API_URL.DISMISS_NEW_BEST.type,
    data: { level },
  });
  return res.data;
}
