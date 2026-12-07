import { ApprovalStatusBadge } from "@/features/production-planner/components/ApprovalStatusBadge";
import type { ContentCardHeaderProps } from "@/features/production-planner/types/contentCard";
import { formatContentIndex } from "@/features/production-planner/utils/contentApprovalUtils";
import { Checkbox } from "@/shared/ui/checkbox";

export function ContentCardHeader({
  content,
  index,
  editingDetails,
  isDraft,
  showStatus,
  overallStatus,
  selectable,
  selected,
  onToggleSelected,
}: ContentCardHeaderProps) {
  return (
    <header className="flex items-start justify-between gap-3 border-b border-border/60 px-4 py-3 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        {selectable ? (
          <Checkbox
            checked={selected}
            onCheckedChange={() => onToggleSelected?.()}
            aria-label={`Select ${content.item_name || "content"}`}
            className="mt-0.5"
          />
        ) : null}
        <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-muted-foreground">
          {formatContentIndex(index)}
        </span>
        {editingDetails ? (
          <p className="text-xs font-medium text-muted-foreground">{isDraft ? "New content" : "Editing content"}</p>
        ) : (
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-foreground">{content.item_name}</h3>
            {content.moved_to_post_id ? (
              <p className="mt-0.5 text-[11px] font-medium text-primary">Moved to postings calendar</p>
            ) : null}
          </div>
        )}
      </div>
      {showStatus ? <ApprovalStatusBadge status={overallStatus} /> : null}
    </header>
  );
}
