import { Progress } from "@/components/ui/progress";

// A number with its name, a hint and a progress bar, above the board
export function CrmSummaryCard({ label, value, hint, progress }) {
  return (
    <div className="flex h-full w-full flex-col rounded-2xl border border-border bg-card p-4 text-left shadow-xs">
      <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      {progress === undefined ? null : <Progress value={progress} className="mt-2 h-1.5" aria-label={label} />}
    </div>
  );
}
