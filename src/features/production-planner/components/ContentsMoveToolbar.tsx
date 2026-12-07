import type { ContentsMoveToolbarProps } from "@/features/production-planner/types/contentsList";
import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";

/** "Select all shoot-completed" and "Move to" above the content cards. */
export function ContentsMoveToolbar({ eligibleCount, allSelected, selectedCount, onToggleAll, onMove }: ContentsMoveToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/20 px-6 py-3">
      <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Checkbox checked={allSelected} onCheckedChange={() => onToggleAll?.()} aria-label="Select all shoot-completed content" />
        Select all shoot-completed ({eligibleCount})
      </label>
      <Button type="button" size="sm" className="rounded-full" disabled={selectedCount === 0} onClick={onMove}>
        Move to
        {selectedCount > 0 ? ` (${selectedCount})` : ""}
      </Button>
    </div>
  );
}
