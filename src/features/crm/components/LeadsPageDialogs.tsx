import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadImportDialog } from "@/features/crm/components/LeadImportDialog";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import { LeadTagDialog } from "@/features/crm/components/LeadTagDialog";
import type { LeadsPageDialogsProps } from "@/features/crm/types/leadsPageComponents";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** Add/edit, import, stage change, tag, bulk reassign and bulk delete dialogs of the leads page. */
export function LeadsPageDialogs({
  form,
  board,
  bulk,
  importOpen,
  onImportOpenChange,
  existingLeads,
  onImported,
}: LeadsPageDialogsProps) {
  return (
    <>
      <LeadDialog {...form.dialog} />
      <LeadImportDialog
        open={importOpen}
        onOpenChange={onImportOpenChange}
        existingLeads={existingLeads}
        onImported={onImported}
      />
      <LeadStageChangeDialog {...board.stageDialog} />
      <LeadStageChangeDialog {...bulk.stageDialog} />
      <LeadTagDialog {...bulk.tagDialog} />
      <ConfirmationModal
        open={bulk.assignConfirm.open}
        onOpenChange={bulk.assignConfirm.onOpenChange}
        title={bulk.assignConfirm.title}
        description="Each person gets one summary, not one notification per lead."
        confirmLabel="Reassign"
        loading={bulk.isWorking}
        onConfirm={bulk.assignConfirm.onConfirm}
      />
      <ConfirmationModal
        open={bulk.deleteConfirm.open}
        onOpenChange={bulk.deleteConfirm.onOpenChange}
        title={bulk.deleteConfirm.title}
        description="Deleted leads stay restorable for 30 days from the Deleted view."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={bulk.isWorking}
        onConfirm={bulk.deleteConfirm.onConfirm}
      />
    </>
  );
}
