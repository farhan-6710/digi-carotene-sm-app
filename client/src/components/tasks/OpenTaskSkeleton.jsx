import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

// An open task while it loads: the title, the four facts and the first card
export function OpenTaskSkeleton() {
  return (
    <div className="space-y-5">
      <LoadingSkeleton>
        <p>DC-100 · Name of the project</p>
        <p className="mt-2 page-title">Name of the task</p>
      </LoadingSkeleton>
      <div className="raised-card px-5 py-2">
        <RowsSkeleton rows={1} />
      </div>
      <div className="raised-card px-5 py-2">
        <RowsSkeleton rows={6} />
      </div>
    </div>
  );
}
