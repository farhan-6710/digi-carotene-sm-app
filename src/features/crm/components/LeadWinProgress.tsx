import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadWinProgressProps } from "@/features/crm/types/summaryComponents";
import { cn } from "@/shared/lib/utils";
import { Progress } from "@/shared/ui/progress";

/** Chance of winning the lead, taken from its stage's win % (CRM settings → Pipeline). */
export function LeadWinProgress({ stage, className }: LeadWinProgressProps) {
  const { stages } = useCrmConfig();
  const percent = stages.find((item) => item.key === stage)?.probability ?? 0;

  return (
    <span className={cn("flex items-center gap-2", className)} title={`Win chance ${percent}%`}>
      <Progress value={percent} className="h-1.5 min-w-10 flex-1" aria-label="Win chance" />
      <span className="w-9 shrink-0 text-right text-xs font-semibold text-foreground tabular-nums">{percent}%</span>
    </span>
  );
}
