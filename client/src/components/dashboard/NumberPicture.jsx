import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCardBar } from "@/components/shared/StatCardBar";
import { StatCardTrend } from "@/components/shared/StatCardTrend";

// The picture at the bottom of a number card: a bar cut into parts, or a line with its days in words below it.
// Without both its list still loads
export function NumberPicture({ parts, trend }) {
  if (parts) return <StatCardBar parts={parts} />;
  if (trend) {
    return (
      <>
        <StatCardTrend label={trend.caption} points={trend.points} />
        <p className="mt-1 text-xs text-muted-foreground">{trend.caption}</p>
      </>
    );
  }
  return (
    <LoadingSkeleton>
      <div className="h-14 rounded-md" />
    </LoadingSkeleton>
  );
}
