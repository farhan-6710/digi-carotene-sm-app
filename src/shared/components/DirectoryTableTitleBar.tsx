import type { DirectoryTableTitleBarProps } from "@/shared/types/directory";

/** Compact card header: title, count badge and short description on the left; actions on the right; optional filter row. */
export function DirectoryTableTitleBar({ title, description, headerAside, filters, count }: DirectoryTableTitleBarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5 sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {count === undefined ? null : (
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums">{count}</span>
          )}
          {description ? <p className="min-w-0 text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {headerAside ? <div className="flex min-w-0 flex-wrap items-center gap-1.5">{headerAside}</div> : null}
      </div>

      {filters ? (
        <div className="flex w-full min-w-0 flex-col gap-2 border-b border-border px-4 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
          {filters}
        </div>
      ) : null}
    </>
  );
}
