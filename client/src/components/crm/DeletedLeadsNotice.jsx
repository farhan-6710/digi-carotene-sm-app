import { ArrowLeft, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStatusChips";

const ACTIVE_VIEW = `stage=${LEAD_STATUS_STAGES.active.join(",")}`;

// Says that the list shows deleted leads, with the way back.
// Going back also resets the filters, in one change of the address
export function DeletedLeadsNotice({ onApplyView }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-sm">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Trash2 className="size-4" aria-hidden="true" />
        Deleted leads. Select some to restore them.
      </span>
      <Button type="button" size="sm" variant="outline" onClick={() => onApplyView(ACTIVE_VIEW)}>
        <ArrowLeft aria-hidden="true" />
        Back to leads
      </Button>
    </div>
  );
}
