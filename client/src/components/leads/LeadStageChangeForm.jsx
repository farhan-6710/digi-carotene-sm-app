import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadDealValueField } from "@/components/leads/LeadDealValueField";
import { ComboBox } from "@/components/shared/ComboBox";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { OTHER_LOST_REASON } from "@/constants/crm-settings/crmSettings";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { cn } from "@/lib/utils";
import { lostReasonOptions } from "@/utils/leads/leadStageRules";

// The fields and buttons inside LeadStageChangeDialog. They start empty each time it opens
export function LeadStageChangeForm({ stage, askLostReason, askExpectedValue, isSaving, onCancel, onConfirm }) {
  const { picklistOptions } = useCrmSettings();
  const [lostReason, setLostReason] = useState("");
  const [lostNote, setLostNote] = useState("");
  const [amount, setAmount] = useState("");
  const [dealType, setDealType] = useState("retainer");

  const hasAmount = amount.trim() !== "" && Number(amount) >= 0;
  const isFilled = (!askLostReason || lostReason !== "") && (!askExpectedValue || hasAmount);

  // Send only what was asked. Fields without a value are left out
  const confirm = () =>
    onConfirm({
      ...(askLostReason && { lost_reason: lostReason, lost_note: lostNote }),
      ...(askExpectedValue && { expected_value_monthly: Number(amount), deal_type: dealType }),
    });

  return (
    <>
      <div className="space-y-4 py-2">
        {askLostReason ? (
          <label className="block text-xs font-semibold text-muted-foreground">
            Lost reason *
            <div className="mt-2">
              <ComboBox
                listTitle="Lost reason"
                mode="value"
                value={lostReason}
                onChange={setLostReason}
                placeholder="Pick a reason"
                options={lostReasonOptions(picklistOptions("lost_reason"), stage)}
                disabled={isSaving}
              />
            </div>
          </label>
        ) : null}
        {askLostReason && lostReason === OTHER_LOST_REASON ? (
          <label className="block text-xs font-semibold text-muted-foreground">
            Lost note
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
          <LeadDealValueField
            dealType={dealType}
            amount={amount}
            required
            disabled={isSaving}
            onDealTypeChange={setDealType}
            onAmountChange={setAmount}
          />
        ) : null}
      </div>

      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
          Cancel
        </Button>
        <Button type="button" disabled={isSaving || !isFilled} onClick={confirm}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Move
        </Button>
      </DialogFooter>
    </>
  );
}
