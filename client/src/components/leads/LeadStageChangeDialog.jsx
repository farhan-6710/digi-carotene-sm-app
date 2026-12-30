import { LeadStageChangeForm } from "@/components/leads/LeadStageChangeForm";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";

// Asks for the lost reason or the deal value that a stage needs. Cancel leaves the lead where it was.
// onConfirm gets the answers as the server wants them
export function LeadStageChangeDialog({ open, stage, count, onCancel, ...formProps }) {
  const { stageLabel } = useCrmSettings();
  const target = stage ? stageLabel(stage) : "";

  return (
    <Dialog open={open && stage !== null} onOpenChange={(isOpen) => !isOpen && !formProps.isSaving && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move {count === 1 ? "lead" : `${count} leads`} to {target}</DialogTitle>
          <DialogDescription>
            {target} needs a little more information before the move is saved.
          </DialogDescription>
        </DialogHeader>
        <LeadStageChangeForm stage={stage} onCancel={onCancel} {...formProps} />
      </DialogContent>
    </Dialog>
  );
}
