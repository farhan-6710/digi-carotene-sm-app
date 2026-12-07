import type { DirectoryTableTitleBarProps } from "@/shared/types/directory";

export function DirectoryTableTitleBar({
  title,
  description,
  headerAside,
  filters,
}: DirectoryTableTitleBarProps) {
  return (
    <>
  <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
    <div className="min-w-0 flex-1">
      <div className="text-sm font-semibold">{title}</div>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
    {headerAside ? (
      <div className="flex w-full min-w-0 shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
        {headerAside}
      </div>
    ) : null}
  </div>

  {filters ? (
    <div className="border-t border-border px-6 py-3">
      <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {filters}
      </div>
    </div>
  ) : null}
    </>
  );
}
