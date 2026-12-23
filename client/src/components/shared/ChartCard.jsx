// A card with a title around a chart. Without data it shows emptyMessage
export function ChartCard({
  title,
  description,
  action,
  isEmpty = false,
  emptyMessage = "No data available yet.",
  children,
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-4 shadow-xs sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description ? (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>

      {isEmpty ? (
        <div className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="flex-1">{children}</div>
      )}
    </div>
  );
}
