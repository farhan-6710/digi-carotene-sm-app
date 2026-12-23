import { PRODUCTION_PLAN_APPROVAL_STATUS_LABELS } from "@/constants/production-plans/approvalStatus";
import { cn } from "@/lib/utils";

const statusStyles = {
  pending:
    "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20",
  approved:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  rejected:
    "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20",
};

// An approval status as a coloured label
export function ApprovalStatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase",
        statusStyles[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {PRODUCTION_PLAN_APPROVAL_STATUS_LABELS[status]}
    </span>
  );
}
