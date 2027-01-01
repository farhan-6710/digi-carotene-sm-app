// The bar above the panel of a table: its title, the number of rows and a quiet line, with a few buttons on the right.
// The search has a row of its own, see `toolbar` of DataTable
export function DataTableTitleBar({ title, description, actions, count }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-card py-2">
      <div className="min-w-0 flex-1 basis-40 sm:flex-initial sm:basis-auto">
        <h2 className="section-title">
          {title}
          {count === undefined ? null : (
            <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
          )}
        </h2>
        {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex min-w-0 flex-wrap items-center gap-controls">{actions}</div> : null}
    </div>
  );
}
