// The top of a page: title, text and actions. On a phone each action takes the full width, but not the options in a pill bar
export function PageHeader({
  heading,
  description,
  backButton,
  actions,
}) {
  const hasTitleBlock = Boolean(heading || description);
  const hasActionsRow = hasTitleBlock || actions;

  return (
    <header className="w-full min-w-0 space-y-4">
      {backButton ? (
        <div className="flex items-center">{backButton}</div>
      ) : null}

      {hasActionsRow ? (
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          {hasTitleBlock ? (
            <div className="min-w-0 w-full lg:min-w-72 lg:flex-1">
              {heading ? (
                <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                  {heading}
                </h1>
              ) : null}
              {description ? (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {description}
                </p>
              ) : null}
            </div>
          ) : null}
          {actions ? (
            <div
              className={
                hasTitleBlock
                  ? "flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:w-auto lg:justify-end [&_a]:w-full sm:[&_a]:w-auto [&_button:not([role=group]_*)]:w-full sm:[&_button:not([role=group]_*)]:w-auto"
                  : "w-full min-w-0"
              }
            >
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
