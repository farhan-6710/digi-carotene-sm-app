import type { CrmSummaryCardProps } from "@/features/crm/types/summaryComponents";

/** Count card with an optional breakdown, used across CRM tabs. */
export function CrmSummaryCard({ label, value, hint, rows, onClick }: CrmSummaryCardProps) {
  const body = (
    <>
      <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      {rows?.length ? (
        <dl className="mt-3 space-y-1 border-t border-border pt-3 text-xs">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-2">
              <dt className="truncate text-muted-foreground">{row.label}</dt>
              <dd className="font-semibold text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </>
  );
  const className = "block h-full w-full self-start rounded-2xl border border-border bg-card p-4 text-left shadow-xs";

  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer hover:border-primary/60`}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}
