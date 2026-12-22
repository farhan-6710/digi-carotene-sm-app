import { META_GRAPH_BASE_URL } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { formatMetaApiError } from "@/features/growth-and-analytics/utils/meta/metaApiErrors";
import { callGrowthProxy } from "@/services/growth/growthProxyService";

/** Graph GET through the growth proxy, which adds the token. `asPage` uses the Page's token. */
export async function graphGet(version, path, params, asPage = false) {
  const url = new URL(`${META_GRAPH_BASE_URL}/${version}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return throwOnGraphError(await callGrowthProxy({ provider: "meta", url: url.toString(), asPage }));
}

function throwOnGraphError(json) {
  const error = json.error;
  if (error) {
    throw new Error(formatMetaApiError(error));
  }

  return json;
}

export async function graphGetAll(version, path, params, asPage = false) {
  const first = await graphGet(version, path, params, asPage);
  const items = [...(first.data ?? [])];
  let next = first.paging?.next;

  while (next) {
    const json = await callGrowthProxy({ provider: "meta", url: next, asPage });
    const page = throwOnGraphError(json);
    items.push(...(page.data ?? []));
    next = page.paging?.next;
  }

  return items;
}

export function parseMetaMetricValue(value) {
  if (typeof value === "number") return value;
  if (typeof value?.value === "number") return value.value;
  return 0;
}
