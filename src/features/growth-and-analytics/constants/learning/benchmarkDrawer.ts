import type { BenchmarkMode } from "@/features/growth-and-analytics/types/benchmarks";

export const BENCHMARK_MODE_OPTIONS: Array<{ id: BenchmarkMode; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "manual", label: "Manual" },
  { id: "client_target", label: "Client target" },
];
