import { STAGE_BADGE_CLASS } from "@/features/crm/constants/leadStages";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStageBadgeProps } from "@/features/crm/types/components";
import { cn } from "@/shared/lib/utils";

export function LeadStageBadge({ stage, className }: LeadStageBadgeProps) {
  const { stageLabel } = useCrmConfig();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        STAGE_BADGE_CLASS[stage],
        className,
      )}
    >
      {stageLabel(stage)}
    </span>
  );
}
