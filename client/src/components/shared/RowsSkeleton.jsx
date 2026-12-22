import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

/** Two-line list rows, for lists inside cards, sheets, dropdowns and dialogs. */
export function RowsSkeleton({ rows = 3, className }) {
  return (
    <LoadingSkeleton>
      <div className={cn("divide-y divide-border", className)}>
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="space-y-1.5 py-3">
            <p className="text-sm font-medium">Placeholder row title</p>
            <p className="text-xs">A shorter second line of detail</p>
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
