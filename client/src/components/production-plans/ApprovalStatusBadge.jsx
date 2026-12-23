import { PRODUCTION_PLAN_APPROVAL_STATUS_LABELS } from "@/constants/production-plans/approvalStatus";
import { cn } from "@/lib/utils";

const statusStyles = {
  pending:
    "bg-status-sent-for-approval/10 text-status-sent-for-approval border-status-sent-for-approval/20",
  approved:
    "bg-status-done/10 text-status-done border-status-done/20",
  rejected:
    "bg-destructive/10 text-destructive border-destructive/20",
};

// An approval status as a coloured label
export function ApprovalStatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        statusStyles[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {PRODUCTION_PLAN_APPROVAL_STATUS_LABELS[status]}
    </span>
  );
}
