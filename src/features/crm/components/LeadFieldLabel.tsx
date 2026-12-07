import type { LeadFieldLabelProps } from "@/features/crm/types/leadDetailComponents";

export function LeadFieldLabel({ children }: LeadFieldLabelProps) {
  return <span className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{children}</span>;
}
