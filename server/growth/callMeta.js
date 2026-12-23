import { getKey, providerError } from "../lib/providerError";
import { formatMetaApiError } from "./metaErrors";

const META = "https://graph.facebook.com";
const TIMEOUT_MS = 60_000;
export const ADS_VERSION = "v18.0";
export const PAGES_VERSION = "v18.0";
export const INSTAGRAM_VERSION = "v24.0";

const NO_ANSWER = "Could not reach Meta. Try again in a moment.";

// An id, with at most one word behind it, such as "act_123/insights". Our key can read every client's account,
// so nothing that someone typed as an id may lead to another address
const PATH_PATTERN = /^(act_)?\d+(\/[a-z_]+)?$/;

const getSystemKey = () => getKey("Meta", "META_SYSTEM_USER_TOKEN");

// Meta wants the key in the address, and repeats it in its answers. So no address or raw error is ever logged or
// sent, and the key is taken out of the answer first
async function callMeta(url, key, signal) {
  url.searchParams.set("access_token", key);
  let answer;
  try {
    const limits = [signal, AbortSignal.timeout(TIMEOUT_MS)].filter(Boolean);
    const response = await fetch(url, { signal: AbortSignal.any(limits) });
    answer = JSON.parse((await response.text()).replaceAll(key, ""));
  } catch (error) {
    signal?.throwIfAborted();
    console.error(`Meta did not answer: ${error.name}`);
    throw providerError(NO_ANSWER);
  }
  if (!answer.error) return answer;

  const { code, error_subcode, message } = answer.error;
  console.error(`Meta error ${code}/${error_subcode}: ${message}`);
  throw providerError(formatMetaApiError(answer.error), code);
}

// Asks Meta for one thing. `key` is needed only for a Facebook Page, and `signal` stops the call
export function getFromMeta(version, path, params, { key, signal } = {}) {
  if (!PATH_PATTERN.test(path)) throw providerError("The account ID is not valid. Correct it in Connected accounts.");
  const url = new URL(`${META}/${version}/${path}`);
  url.search = new URLSearchParams(params);
  return callMeta(url, key ?? getSystemKey(), signal);
}

// Asks Meta for a list and follows its links to the next page until the end
export async function getAllFromMeta(version, path, params, { key, signal } = {}) {
  let answer = await getFromMeta(version, path, params, { key, signal });
  const rows = [...(answer.data ?? [])];
  while (answer.paging?.next) {
    const next = new URL(answer.paging.next);
    if (next.origin !== META) throw providerError(NO_ANSWER); // the key may go only to Meta
    answer = await callMeta(next, key ?? getSystemKey(), signal);
    rows.push(...(answer.data ?? []));
  }
  return rows;
}

// Meta gives the numbers of a Facebook Page only to the Page's own key, which our key can ask for
export async function getPageKey(pageId, signal) {
  const { access_token } = await getFromMeta(PAGES_VERSION, pageId, { fields: "access_token" }, { signal });
  if (access_token) return access_token;
  throw providerError("Could not get a Page token. Assign the Page to the system user (ANALYZE or higher).");
}
