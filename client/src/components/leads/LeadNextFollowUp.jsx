import { EmptyCell } from "@/components/shared/EmptyCell";
import { formatIstDateTime } from "@/utils/crm/leadListFormatUtils";
import { isLeadLate } from "@/utils/crm/leadNextStepUtils";
import { isOpenStage } from "@/utils/crm/leadStageUtils";

// When the next follow-up of a lead is due. A late one is red and says so
export function LeadNextFollowUp({ lead }) {
  if (!lead.next_follow_up_at) {
    return isOpenStage(lead.stage) ? <span className="text-muted-foreground">No next step</span> : <EmptyCell />;
  }
  const dueAt = formatIstDateTime(lead.next_follow_up_at);
  if (isLeadLate(lead)) {
    return (
      <span className="font-semibold text-destructive">
        Late · <span className="whitespace-nowrap">{dueAt}</span>
      </span>
    );
  }
  return <span>{dueAt}</span>;
}
