import { LeadFieldLabel } from "@/features/crm/components/LeadFieldLabel";
import type { LeadFollowUpFieldProps } from "@/features/crm/types/leadDetailComponents";
import { formatIstDateTime, isPastDue } from "@/features/crm/utils/leadListFormatUtils";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Next follow-up time; a button that opens the editor when it can be changed. */
export function LeadFollowUpField({ lead, onEditFollowUp }: LeadFollowUpFieldProps) {
  const overdue = isPastDue(lead.next_follow_up_at);
  const when = lead.next_follow_up_at ? formatIstDateTime(lead.next_follow_up_at) : null;

  return (
    <div className="space-y-1.5">
      <LeadFieldLabel>Next follow-up</LeadFieldLabel>
      {onEditFollowUp ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn("h-8 w-full justify-start px-3 font-normal", overdue && "border-destructive/40 text-destructive")}
          onClick={onEditFollowUp}
        >
          {when ?? "Set follow-up"}
        </Button>
      ) : (
        <p className={cn("flex h-8 items-center text-sm", overdue ? "font-medium text-destructive" : "text-foreground")}>
          {when ?? "Not set"}
        </p>
      )}
    </div>
  );
}
