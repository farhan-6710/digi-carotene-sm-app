import { LeadStageChangeFields } from "@/features/crm/components/LeadStageChangeFields";
import { useStageChangeForm } from "@/features/crm/hooks/useStageChangeForm";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStageChangeDialogProps } from "@/features/crm/types/components";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

/** Asks for the fields a stage needs (spec E1-S1 / E1-S2). Cancel reverts the move. */
export function LeadStageChangeDialog({
  open,
  stage,
  count,
  askLostReason,
  askExpectedValue,
  isSaving = false,
  onCancel,
  onConfirm,
}: LeadStageChangeDialogProps) {
  const { stageLabel } = useCrmConfig();
  const form = useStageChangeForm(open, askLostReason, askExpectedValue);
  const target = stage ? stageLabel(stage) : "";

  return (
    <Dialog open={open && stage !== null} onOpenChange={(next) => !next && onCancel()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Move {count === 1 ? "lead" : `${count} leads`} to {target}</DialogTitle>
          <DialogDescription>
            {target} needs a little more information before the move is saved.
          </DialogDescription>
        </DialogHeader>

        <LeadStageChangeFields
          form={form}
          stage={stage}
          askLostReason={askLostReason}
          askExpectedValue={askExpectedValue}
          disabled={isSaving}
        />

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving || !form.canMove}
            onClick={() => void onConfirm(form.result())}
          >
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
