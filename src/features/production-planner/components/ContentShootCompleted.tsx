import type { ContentShootCompletedProps } from "@/features/production-planner/types/contentCard";
import { cn } from "@/shared/lib/utils";
import { Switch } from "@/shared/ui/switch";

/** "Shoot completed" switch for those who may set it; a read-only "Yes" for others once done. */
export function ContentShootCompleted({
  canEdit,
  canToggle,
  allApprovalsDone,
  checked,
  completed,
  isSaving,
  onChange,
}: ContentShootCompletedProps) {
  if (!canEdit) {
    if (!completed) return null;
    return (
      <div className="rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Shoot completed</p>
        <p className="mt-1 text-sm text-foreground">Yes</p>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border border-border/60 bg-muted/20 px-3 py-2.5",
        !canToggle && !completed && "opacity-60",
      )}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">Shoot completed</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {allApprovalsDone ? "Confirm after the shoot is done." : "Available once all three approvals are approved."}
        </p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onChange}
        disabled={isSaving || !canToggle}
        aria-label="Shoot completed"
      />
    </div>
  );
}
