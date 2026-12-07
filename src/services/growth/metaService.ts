import { META_GRAPH_BASE_URL } from "@/features/growth-and-analytics/constants/shared/metaConfig";
import { formatMetaApiError } from "@/features/growth-and-analytics/utils/meta/metaApiErrors";
import { mapIgMediaType } from "@/features/growth-and-analytics/utils/meta/metaSyncMappers";
import {
  getMetaSyncRange,
  type MetaSyncRange,
} from "@/features/growth-and-analytics/utils/meta/metaSyncRanges";

type GraphList<T> = { data?: T[]; paging?: { next?: string } };

export async function graphGet(
  version: string,
  path: string,
  params: Record<string, string>,
): Promise<Record<string, unknown>> {
  const url = new URL(`${META_GRAPH_BASE_URL}/${version}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  let json: Record<string, unknown>;
  try {
    const response = await fetch(url.toString());
    json = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new Error("Could not reach Meta. Check your connection and try again.");
  }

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
): Promise<T[]> {
  const first = (await graphGet(version, path, params)) as GraphList<T>;
  const items = [...(first.data ?? [])];
  let next = first.paging?.next;

  while (next) {
    const response = await fetch(next);
    const page = (await response.json()) as GraphList<T>;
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
