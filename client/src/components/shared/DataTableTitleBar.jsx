// The top of a table: its title, the number of rows and a short text, with the search, filters and buttons.
// On a phone the search has a row of its own; a single button stays next to the title
export function DataTableTitleBar({ title, description, actions, count }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1 basis-40 sm:flex-initial sm:basis-auto">
        <h2 className="section-title">
          {title}
          {count === undefined ? null : (
            <span className="ml-2 text-sm font-normal text-muted-foreground tabular-nums">{count}</span>
          )}
        </h2>
        {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex min-w-0 flex-wrap items-center gap-controls max-sm:has-[[type=search]]:w-full">{actions}</div> : null}
    </div>
  );
}
