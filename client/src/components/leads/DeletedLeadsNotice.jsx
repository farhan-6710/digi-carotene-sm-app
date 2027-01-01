import { ArrowLeft } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { Button } from "@/components/ui/button";
import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";

const OPEN_LEADS_VIEW = `stage=${LEAD_STATUS_STAGES.active.join(",")}`;

// Says that the list shows deleted leads, with the way back.
// Going back also resets the filters, in one change of the address
export function DeletedLeadsNotice({ onApplyView }) {
  return (
    <FadeIn className="flex flex-wrap items-center justify-between gap-3 card-surface px-4 py-3">
      <p>These leads are deleted. Select some to restore them.</p>
      <Button type="button" size="sm" variant="outline" onClick={() => onApplyView(OPEN_LEADS_VIEW)}>
        <ArrowLeft aria-hidden="true" />
        Back to leads
      </Button>
    </FadeIn>
  );
}
