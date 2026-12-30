import axios from "axios";

import { API_URL } from "@/constants/API";
import { readLastLine, readLatestStep } from "@/utils/results/shared/syncSteps";

const NOT_FINISHED = "The connection was lost before everything was loaded. Try again in a few minutes.";

// Connecting and Refetch take minutes, so the server answers with a line for each step. `onStep` gets every new step,
// and `signal` cancels. The last line is the result or an error
async function sendAndFollowSteps(request, { signal, onStep }) {
  try {
    const res = await axios({
      ...request,
      signal,
      responseType: "text",
      transformResponse: readLastLine,
      onDownloadProgress: ({ event }) => {
        const step = readLatestStep(event.target.responseText);
        if (step) onStep(step);
      },
    });
    if (res.data?.result) return res.data.result;
    throw new Error(res.data?.error ?? NOT_FINISHED);
  } catch (error) {
    signal.throwIfAborted(); // the user cancelled, so it is not a failure
    throw error;
  }
}

// Connect a Meta or Google ad account and load its last 90 days
export function connectAdAccount(data, options) {
  return sendAndFollowSteps(
    { url: API_URL.CONNECT_AD_ACCOUNT.url, method: API_URL.CONNECT_AD_ACCOUNT.type, data },
    options,
  );
}

// Connect an Instagram account and load its last 90 days, or connect a Facebook Page
export function connectOrganicAccount(data, options) {
  return sendAndFollowSteps(
    { url: API_URL.CONNECT_ORGANIC_ACCOUNT.url, method: API_URL.CONNECT_ORGANIC_ACCOUNT.type, data },
    options,
  );
}

// Load the last 90 days of an ad account again
export function syncAdAccount(id, options) {
  return sendAndFollowSteps(
    { url: `${API_URL.SYNC_AD_ACCOUNT.url}/${id}/sync`, method: API_URL.SYNC_AD_ACCOUNT.type },
    options,
  );
}

// Load the last 90 days of an Instagram account again
export function syncOrganicAccount(id, options) {
  return sendAndFollowSteps(
    { url: `${API_URL.SYNC_ORGANIC_ACCOUNT.url}/${id}/sync`, method: API_URL.SYNC_ORGANIC_ACCOUNT.type },
    options,
  );
}
