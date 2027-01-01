import { AnimatePresence } from "framer-motion";
import { UserPen } from "lucide-react";

import { LeadStageChangeDialog } from "@/components/leads/LeadStageChangeDialog";
import { LeadTagDialog } from "@/components/leads/LeadTagDialog";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";
import { countLeads } from "@/utils/leads/leadFormats";
import { needsExpectedValue, needsLostReason } from "@/utils/leads/leadStageRules";

// What the bar of selected leads asks before it changes them. asking: { action, value }, or null when nothing is open
export function LeadsBulkDialogs({ asking, count, lacksValue, isSaving, onClose, onConfirm }) {
  const { memberName } = useCrmMembers();
  const stage = asking?.action === "stage" ? asking.value : null;

  return (
    <>
      <AnimatePresence>
        {stage ? (
          <LeadStageChangeDialog
            key="stage"
            stage={stage}
            count={count}
            askLostReason={needsLostReason(stage)}
            askExpectedValue={needsExpectedValue(stage) && lacksValue}
            isSaving={isSaving}
            onCancel={onClose}
            onConfirm={onConfirm}
          />
        ) : null}
        {asking?.action === "tag" ? (
          <LeadTagDialog key="tag" count={count} isSaving={isSaving} onCancel={onClose} onConfirm={(tag) => onConfirm({ value: tag })} />
        ) : null}
      </AnimatePresence>
      <ConfirmationModal
        open={asking?.action === "owner"}
        onOpenChange={onClose}
        icon={UserPen}
        title={`Reassign ${countLeads(count)} to ${memberName(asking?.value)}?`}
        description="Each person gets one summary, not one notification per lead."
        confirmLabel="Reassign"
        loading={isSaving}
        onConfirm={() => onConfirm()}
      />
      <DeleteConfirmationModal
        open={asking?.action === "delete"}
        onOpenChange={onClose}
        title={`Delete ${countLeads(count)}?`}
        description="Deleted leads can be restored under More, Deleted leads."
        loading={isSaving}
        onConfirm={() => onConfirm()}
      />
    </>
  );
}
