// The top of a card on the Dashboard: icon, title, how many (count) and what stands on the right (children)
export function DashboardCardHeading({ id, icon: Icon, title, count, children }) {
  return (
    <div className="flex min-h-13 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-3 pb-2 sm:px-5">
      <h2 id={id} className="flex min-w-0 items-center gap-2.5 section-title">
        <Icon className="size-4.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        {title}
        {count ? <span className="text-sm font-normal text-muted-foreground tabular-nums">{count}</span> : null}
      </h2>
      {children}
    </div>
  );
}
