import { STAGE_BADGE_CLASS } from "@/constants/crm/leadStages";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { cn } from "@/lib/utils";

// The stage of a lead as a coloured label
export function LeadStageBadge({ stage, className }) {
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
