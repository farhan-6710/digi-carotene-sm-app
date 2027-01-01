import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCardBar } from "@/components/shared/StatCardBar";
import { StatCardColumns } from "@/components/shared/StatCardColumns";
import { StatCardRows } from "@/components/shared/StatCardRows";
import { StatCardTrend } from "@/components/shared/StatCardTrend";

// The picture at the bottom of a number card. graph: { bar }, { columns }, { rows } or { trend }.
// Without it the list still loads
export function NumberPicture({ graph }) {
  if (graph?.bar) return <StatCardBar parts={graph.bar} />;
  if (graph?.columns) return <StatCardColumns columns={graph.columns} />;
  if (graph?.rows) return <StatCardRows rows={graph.rows} />;
  if (graph?.trend) return <StatCardTrend points={graph.trend} />;
  return (
    <LoadingSkeleton>
      <div className="h-18 rounded-md" />
    </LoadingSkeleton>
  );
}
