import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { cn } from "@/lib/utils";

const ROWS = 10;

// A text about as long as the real one. Before the name stands only the checkbox
function getCellText(index, nameIndex) {
  if (index < nameIndex) return "···";
  if (index === nameIndex) return "The name of the row";
  return "Some text";
}

// The rows of a table while it loads, in the same columns as its real rows
export function TableRowsSkeleton({ columns, gridClass, gridStyle }) {
  const nameIndex = columns[0].id === "bulk" ? 1 : 0;

  return (
    <LoadingSkeleton>
      <div className="divide-y divide-border/60">
        {Array.from({ length: ROWS }, (_, row) => (
          <div
            key={row}
            className={cn("grid items-center gap-4 px-4 py-3.5 text-xs leading-none sm:px-5", gridClass)}
            style={gridStyle}
          >
            {columns.map((column, index) => (
              <div key={column.id ?? index} className="min-w-0 space-y-2">
                <p className="truncate">{getCellText(index, nameIndex)}</p>
                {index === nameIndex ? <p className="truncate">A line below it</p> : null}
              </div>
            ))}
          </div>
        ))}
      </div>
    </LoadingSkeleton>
  );
}
