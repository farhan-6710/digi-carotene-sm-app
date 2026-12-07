import type { BenchmarkMode } from "@/features/growth-and-analytics/types/benchmarks";

export const BENCHMARK_MODE_OPTIONS: Array<{ value: BenchmarkMode; label: string }> = [
  { value: "auto", label: "Auto" },
  { value: "manual", label: "Manual" },
  { value: "client_target", label: "Client target" },
];
