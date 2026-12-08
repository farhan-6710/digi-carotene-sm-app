import type { CrmSummaryCardProps } from "@/features/crm/types/summaryComponents";
import { Progress } from "@/shared/ui/progress";

/** Count card with an optional breakdown, used across CRM tabs. */
export function CrmSummaryCard({ label, value, hint, progress, rows, onClick }: CrmSummaryCardProps) {
  const body = (
    <>
      <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      {progress === undefined ? null : <Progress value={progress} className="mt-2 h-1.5" aria-label={label} />}
      {rows?.length ? (
        <dl className="mt-3 space-y-2 border-t border-border pt-3 text-xs">
          {rows.map((row) => (
            <div key={row.label}>
              <div className="flex justify-between gap-2">
                <dt className="truncate text-muted-foreground">{row.label}</dt>
                <dd className="font-semibold text-foreground">{row.value}</dd>
              </div>
              {typeof value === "number" ? (
                <Progress value={value ? (row.value / value) * 100 : 0} className="mt-1 h-1" aria-hidden="true" />
              ) : null}
            </div>
          ))}
        </dl>
      ) : null}
    </>
  );
  // flex-col: a <button> would otherwise centre its content vertically.
  const className = "flex h-full w-full flex-col rounded-2xl border border-border bg-card p-4 text-left shadow-xs";

  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} cursor-pointer hover:border-primary/60`}>
      {body}
    </button>
  ) : (
    <div className={className}>{body}</div>
  );
}
