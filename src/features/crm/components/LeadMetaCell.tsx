import { LeadFieldLabel } from "@/features/crm/components/LeadFieldLabel";
import type { LeadMetaCellProps } from "@/features/crm/types/leadDetailComponents";
import { cn } from "@/shared/lib/utils";

/** One cell of the lead header's key-facts strip: label, control, optional hint. */
export function LeadMetaCell({ label, hint, className, children }: LeadMetaCellProps) {
  return (
    <div className={cn("min-w-0 space-y-1.5 bg-card px-4 py-3 sm:px-5", className)}>
      <LeadFieldLabel>{label}</LeadFieldLabel>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
