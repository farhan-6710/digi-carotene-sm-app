import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";

/** Filters that differ from the defaults (60 days, everything else "all"). */
export function countActiveChangeFilters(filters: {
  range: string;
  category: string;
  status: string;
  madeBy: string;
}): number {
  const { range, category, status, madeBy } = filters;
  return (
    (range !== "60" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (madeBy !== "all" ? 1 : 0)
  );
}

/** "5 Mar, 02:30 pm" style time for the changes table (en-IN). */
export function formatWhen(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** One-line description of the benchmark's mode and method. */
export function benchmarkSummary(b: Pick<CampaignBenchmark, "mode" | "method"> | null): string {
  if (!b) return "No benchmark yet";
  if (b.mode === "auto") {
    const method =
      b.method === "top3"
        ? "top 3 windows"
        : b.method === "best"
          ? "best window"
          : "80th percentile";
    return `Auto · ${method}`;
  }
  if (b.mode === "client_target") return "Client target";
  return "Manual target";
}
