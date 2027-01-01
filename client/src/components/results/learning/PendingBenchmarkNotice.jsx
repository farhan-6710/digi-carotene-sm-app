import { BenchmarkReviewButtons } from "@/components/results/learning/BenchmarkReviewButtons";
import { BenchmarkTargets } from "@/components/results/learning/BenchmarkTargets";
import { FadeIn } from "@/components/shared/FadeIn";
import { cn } from "@/lib/utils";

// A new benchmark that waits for approval. It is amber only for the people who can answer
export function PendingBenchmarkNotice({ benchmark, kpiKeys, currencyCode, canApprove, item }) {
  return (
    <FadeIn as="section" className={cn("space-y-3 card-surface p-4 sm:p-5", canApprove && "border-warning/30 bg-warning/10")}>
      <div>
        <h2 className="section-title">
          {canApprove ? "A new benchmark waits for your answer" : "A new benchmark waits for approval"}
        </h2>
        <p className="mt-1">{benchmark.reason ?? "Until then, the numbers are compared with the old one."}</p>
      </div>
      <div className="max-w-md">
        <BenchmarkTargets values={benchmark.values} kpiKeys={kpiKeys} currencyCode={currencyCode} />
      </div>
      {canApprove ? <BenchmarkReviewButtons benchmark={benchmark} {...item} /> : null}
    </FadeIn>
  );
}
