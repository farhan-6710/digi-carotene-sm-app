import { ApprovalStatusBadge } from "@/components/production-plans/ApprovalStatusBadge";
import { ApprovalStatusSelect } from "@/components/production-plans/ApprovalStatusSelect";
import { cn } from "@/lib/utils";

/** One approver's status: a picker for whoever may change it, a badge for everyone else. */
export function ContentApprovalField({ label, status, canChange, disabled, onChange }) {
  return (
    <div className={cn("rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5", canChange && disabled && "opacity-60")}>
      <p className="mb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      {canChange ? (
        <ApprovalStatusSelect
          value={status}
          onChange={onChange}
          disabled={disabled}
          placeholder="Select status"
          listTitle={`Select ${label.toLowerCase()} approval`}
        />
      ) : (
        <ApprovalStatusBadge status={status} />
      )}
    </div>
  );
}
