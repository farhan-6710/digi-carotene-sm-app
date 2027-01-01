import { RowsSkeleton } from "@/components/shared/RowsSkeleton";

const COLUMNS = ["one", "two", "three", "four", "five"];

// The columns of a board while it loads. A phone shows one column, as on the board itself
export function BoardSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden pb-2">
      {COLUMNS.map((column) => (
        <div key={column} className="w-full shrink-0 card-surface px-3 max-md:not-first:hidden md:w-68">
          <RowsSkeleton rows={6} />
        </div>
      ))}
    </div>
  );
}
