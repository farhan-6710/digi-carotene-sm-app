import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { StatCardColumns } from "@/components/shared/StatCardColumns";
import { StatCardDonut } from "@/components/shared/StatCardDonut";
import { StatCardProgress } from "@/components/shared/StatCardProgress";
import { StatCardRows } from "@/components/shared/StatCardRows";

// The picture at the bottom of a number card. graph: { progress }, { donut }, { weeks } or { rows }.
// Without it the list still loads
export function NumberPicture({ graph }) {
  if (graph?.progress) return <StatCardProgress parts={graph.progress} />;
  if (graph?.donut) return <StatCardDonut parts={graph.donut} />;
  if (graph?.weeks) return <StatCardColumns caption="New leads per week" columns={graph.weeks} />;
  if (graph?.rows) return <StatCardRows rows={graph.rows} />;
  return (
    <LoadingSkeleton>
      <div className="h-18 rounded-md" />
    </LoadingSkeleton>
  );
}
