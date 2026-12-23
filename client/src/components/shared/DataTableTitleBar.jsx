// The top of a table: its title, the number of rows and a short text, with the search, filters and buttons
export function DataTableTitleBar({ title, description, actions, count }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b px-4 py-3 sm:px-5">
      <div className="min-w-0">
        <h2 className="section-title">
          {title}
          {count === undefined ? null : (
            <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
          )}
        </h2>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto">{actions}</div> : null}
    </div>
  );
}
