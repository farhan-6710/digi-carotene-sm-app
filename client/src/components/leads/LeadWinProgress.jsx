import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { Progress } from "@/components/ui/progress";

// Chance of winning the lead, taken from its stage's win % (CRM settings → Pipeline)
export function LeadWinProgress({ stage }) {
  const { stages } = useCrmConfig();
  const percent = stages.find((item) => item.key === stage)?.probability ?? 0;

  return (
    <span className="flex items-center gap-2" title={`Win chance ${percent}%`}>
      <Progress value={percent} className="h-1.5 min-w-10 flex-1" aria-label="Win chance" />
      <span className="w-9 shrink-0 text-right text-xs font-semibold text-foreground tabular-nums">{percent}%</span>
    </span>
  );
}
