import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

// The rows of a list while it loads, each with a title and a line below it
export function RowsSkeleton({ rows = 3, className }) {
  return (
    <LoadingSkeleton>
      <div className={cn("divide-y", className)}>
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="space-y-2 py-2.5 text-xs leading-none">
            <p>The title of the row</p>
            <p>A longer line with the details of the row</p>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
