import type { CampaignBenchmark } from "@/features/growth-and-analytics/types/benchmarks";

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
