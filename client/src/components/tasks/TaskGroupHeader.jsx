/** A band above each group of rows. */
export function TaskGroupHeader({ label, count }) {
  return (
    <div className="bg-muted/50 px-4 py-2 text-xs font-semibold text-muted-foreground sm:px-5">
      {label} <span className="font-normal">· {count}</span>
    </div>
  );
}
