export type InsightPoint = { date: string; value: number };

export function parseInsightValue(
  value:
    | number
    | {
        value?: number;
      }
    | undefined,
): number {
  if (typeof value === "number") return value;
  if (typeof value?.value === "number") return value.value;
  return 0;
}

export function flattenInsightMetrics(
  metrics: Array<{
    name?: string;
    values?: Array<{
      value?: number | { value?: number };
      end_time?: string;
    }>;
  }>,
): Map<string, Record<string, number>> {
  const byDate = new Map<string, Record<string, number>>();

  for (const metric of metrics) {
    const name = metric.name ?? "";
    for (const point of metric.values ?? []) {
      const date = point.end_time?.slice(0, 10);
      if (!date) continue;
      const row = byDate.get(date) ?? {};
      row[name] = (row[name] ?? 0) + parseInsightValue(point.value);
      byDate.set(date, row);
    }
  }

  return byDate;
}

export type InsightMetricBlock = {
  name?: string;
  values?: Array<{
    value?: number | { value?: number };
    end_time?: string;
  }>;
  total_value?: { value?: number | { value?: number } };
};

/** Merges one Meta insight chunk; range totals land on the chunk end date. */
export function mergeInsightChunkIntoByDate(
  byDate: Map<string, Record<string, number>>,
  metrics: InsightMetricBlock[],
  chunk: { from: string; to: string },
): void {
  for (const [date, values] of flattenInsightMetrics(metrics)) {
    if (date >= chunk.from && date <= chunk.to) {
      byDate.set(date, { ...(byDate.get(date) ?? {}), ...values });
    }
  }

  for (const metric of metrics) {
    const name = metric.name ?? "";
    if (!name || metric.values?.length) continue;

    const total = parseInsightValue(metric.total_value?.value);
    if (!total) continue;

    const row = byDate.get(chunk.to) ?? {};
    row[name] = (row[name] ?? 0) + total;
    byDate.set(chunk.to, row);
  }
}
