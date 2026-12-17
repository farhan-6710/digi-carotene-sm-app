import { META_GRAPH_BASE_URL } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { formatMetaApiError } from "@/features/growth-and-analytics/utils/meta/metaApiErrors";
import { mapIgMediaType } from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import {
  getMetaSyncRange,
  type MetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";
import { callGrowthProxy } from "@/services/growth/growthProxyService";

type GraphList<T> = { data?: T[]; paging?: { next?: string } };

/** Graph GET through the growth proxy, which adds the token. `asPage` uses the Page's token. */
export async function graphGet(
  version: string,
  path: string,
  params: Record<string, string>,
  asPage = false,
): Promise<Record<string, unknown>> {
  const url = new URL(`${META_GRAPH_BASE_URL}/${version}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  return throwOnGraphError(await callGrowthProxy({ provider: "meta", url: url.toString(), asPage }));
}

function throwOnGraphError(json: Record<string, unknown>): Record<string, unknown> {
  const error = json.error as
    | {
        message?: string;
        type?: string;
        code?: number;
        error_subcode?: number;
        error_user_title?: string;
        error_user_msg?: string;
      }
    | undefined;
  if (error) {
    throw new Error(formatMetaApiError(error));
  }

  return json;
}

export async function graphGetAll<T>(
  version: string,
  path: string,
  params: Record<string, string>,
  asPage = false,
): Promise<T[]> {
  const first = (await graphGet(version, path, params, asPage)) as GraphList<T>;
  const items = [...(first.data ?? [])];
  let next = first.paging?.next;

  while (next) {
    const json = await callGrowthProxy({ provider: "meta", url: next, asPage });
    const page = throwOnGraphError(json) as GraphList<T>;
    items.push(...(page.data ?? []));
    next = page.paging?.next;
  }

  return items;
}

export type IgInsightMetric = {
  name?: string;
  values?: Array<{ value?: number | { value?: number }; end_time?: string }>;
  total_value?: { value?: number };
};

export function parseMetaMetricValue(value?: number | { value?: number }): number {
  if (typeof value === "number") return value;
  if (typeof value?.value === "number") return value.value;
  return 0;
}

export function getDefaultSyncRange(): MetaSyncRange {
  return getMetaSyncRange();
}

export { mapIgMediaType };
