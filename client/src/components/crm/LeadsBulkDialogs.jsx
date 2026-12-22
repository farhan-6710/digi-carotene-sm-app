import { LeadStageChangeDialog } from "@/components/crm/LeadStageChangeDialog";
import { LeadTagDialog } from "@/components/crm/LeadTagDialog";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { needsExpectedValue, needsLostReason } from "@/utils/crm/leadStageUtils";

// What the bar of selected leads asks before it changes them. asking: { action, value }, or null when nothing is open
export function LeadsBulkDialogs({ asking, count, lacksValue, isSaving, onClose, onConfirm }) {
  const { memberName } = useCrmMembers();
  const stage = asking?.action === "stage" ? asking.value : null;

  return (
    <>
      <LeadStageChangeDialog
        open={stage !== null}
        stage={stage}
        count={count}
        askLostReason={needsLostReason(stage)}
        askExpectedValue={needsExpectedValue(stage) && lacksValue}
        isSaving={isSaving}
        onCancel={onClose}
        onConfirm={onConfirm}
      />
      {asking?.action === "tag" ? (
        <LeadTagDialog count={count} isSaving={isSaving} onCancel={onClose} onConfirm={(tag) => onConfirm({ value: tag })} />
      ) : null}
      <ConfirmationModal
        open={asking?.action === "owner"}
        onOpenChange={onClose}
        title={`Reassign ${countLeads(count)} to ${memberName(asking?.value)}?`}
        description="Each person gets one summary, not one notification per lead."
        confirmLabel="Reassign"
        loading={isSaving}
        onConfirm={() => onConfirm()}
      />
      <ConfirmationModal
        open={asking?.action === "delete"}
        onOpenChange={onClose}
        title={`Delete ${countLeads(count)}?`}
        description="Deleted leads can be restored from the Deleted view."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={() => onConfirm()}
      />
    </>
  );
}
