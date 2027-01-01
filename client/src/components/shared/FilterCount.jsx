// The small teal number in a filter button: how many choices are on
export function FilterCount({ count }) {
  return (
    <span className="inline-flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums">
      {count}
    </span>
  );
}
