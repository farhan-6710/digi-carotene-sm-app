import { useState } from "react";
import { ArrowRightLeft } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LeadDealValueField } from "@/components/leads/LeadDealValueField";
import { ComboBox } from "@/components/shared/ComboBox";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { OTHER_LOST_REASON } from "@/constants/crm-settings/crmSettings";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { cn } from "@/lib/utils";
import { lostReasonOptions } from "@/utils/leads/leadStageRules";

// Asks for the lost reason or the deal value that a stage needs. Cancel leaves the lead where it was.
// onConfirm gets the answers as the server wants them. Show it only while it is open, so it starts empty
export function LeadStageChangeDialog({ stage, count, askLostReason, askExpectedValue, isSaving, onCancel, onConfirm }) {
  const { picklistOptions, stageLabel } = useCrmSettings();
  const target = stageLabel(stage);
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
    <Modal
      open
      onOpenChange={() => !isSaving && onCancel()}
      icon={ArrowRightLeft}
      title={`Move ${count === 1 ? "lead" : `${count} leads`} to ${target}`}
      description={`${target} needs a little more information before the move is saved.`}
      size="medium"
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSaving} onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !isFilled} onClick={confirm}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Move
          </Button>
        </>
      }
    >
      {askLostReason ? (
        <label className={FIELD_LABEL_CLASS}>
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
        <label className={FIELD_LABEL_CLASS}>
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
    </Modal>
  );
}
