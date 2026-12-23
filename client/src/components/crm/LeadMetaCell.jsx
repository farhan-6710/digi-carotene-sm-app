import { cn } from "@/lib/utils";

// One cell of the lead header's row of facts: label, control, optional hint
export function LeadMetaCell({ label, hint, className, children }) {
  return (
    <div className={cn("min-w-0 space-y-1.5 bg-card px-4 py-3 sm:px-5", className)}>
      <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{label}</span>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
