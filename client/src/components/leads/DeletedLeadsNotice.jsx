import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStages";

const OPEN_LEADS_VIEW = `stage=${LEAD_STATUS_STAGES.active.join(",")}`;

// Says that the list shows deleted leads, with the way back.
// Going back also resets the filters, in one change of the address
export function DeletedLeadsNotice({ onApplyView }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted px-4 py-3">
      <p>These leads are deleted. Select some to restore them.</p>
      <Button type="button" size="sm" variant="outline" onClick={() => onApplyView(OPEN_LEADS_VIEW)}>
        <ArrowLeft aria-hidden="true" />
        Back to leads
      </Button>
    </div>
  );
}
