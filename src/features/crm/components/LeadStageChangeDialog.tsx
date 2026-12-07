import { useEffect, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStageChangeDialogProps } from "@/features/crm/types/components";
import { OTHER_LOST_REASON } from "@/features/crm/constants/crmSettings";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { ComboBox } from "@/shared/components/ComboBox";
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
  const { stageLabel, picklistOptions } = useCrmConfig();
  const [lostReason, setLostReason] = useState("");
  const [lostNote, setLostNote] = useState("");
  const [value, setValue] = useState("");

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLostReason("");
      setLostNote("");
      setValue("");
    }
  }, [open]);

  const amount = value.trim() === "" ? null : Number(value);
  const valueOk = !askExpectedValue || (amount !== null && Number.isFinite(amount) && amount >= 0);
  const reasonOk = !askLostReason || lostReason !== "";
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

        <div className="space-y-4 py-2">
          {askLostReason ? (
            <label className="block text-xs font-semibold text-muted-foreground">
              Lost reason *
              <div className="mt-2">
                <ComboBox
                  mode="value"
                  value={lostReason}
                  onChange={setLostReason}
                  placeholder="Pick a reason"
                  options={picklistOptions("lost_reason").map((item) => ({
                    value: item.key,
                    label: item.label,
                  }))}
                  disabled={isSaving}
                />
              </div>
            </label>
          ) : null}
          {askLostReason && lostReason === OTHER_LOST_REASON ? (
            <label className="block text-xs font-semibold text-muted-foreground">
              Note
              <textarea
                value={lostNote}
                onChange={(event) => setLostNote(event.target.value)}
                disabled={isSaving}
                placeholder="What happened?"
                className={cn(formFieldClassName, "mt-2 min-h-20 resize-none")}
              />
            </label>
          ) : null}
          {askExpectedValue ? (
            <label className="block text-xs font-semibold text-muted-foreground">
              Expected monthly value (₹) *
              <input
                type="number"
                inputMode="decimal"
                min={0}
                value={value}
                onChange={(event) => setValue(event.target.value)}
                disabled={isSaving}
                placeholder="25000"
                className={cn(formFieldClassName, "mt-2")}
              />
            </label>
          ) : null}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isSaving || !valueOk || !reasonOk}
            onClick={() =>
              void onConfirm({
                lostReason: askLostReason ? lostReason : null,
                lostNote: lostNote.trim() || null,
                expectedValueMonthly: askExpectedValue ? amount : null,
              })
            }
          >
            Move
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
