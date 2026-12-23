import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

// Above the contents of a plan when some are shot but not in Posts yet: select them and move them
export function MoveToPostsBar({ count, selectedCount, isAllSelected, onToggleAll, onMove }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b bg-secondary px-4 py-3 text-secondary-foreground sm:px-5">
      <label className="flex cursor-pointer items-center gap-3">
        <Checkbox checked={isAllSelected} onCheckedChange={onToggleAll} />
        {count === 1 ? "1 content is shot and not in Posts yet" : `${count} contents are shot and not in Posts yet`}
      </label>
      <Button type="button" size="sm" disabled={selectedCount === 0} onClick={onMove}>
        {selectedCount > 0 ? `Move ${selectedCount} to Posts` : "Move to Posts"}
        <ArrowRight aria-hidden="true" />
      </Button>
    </div>
  );
}
