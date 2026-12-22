import { LeadDealValueField } from "@/components/crm/LeadDealValueField";
import { OTHER_LOST_REASON } from "@/constants/crm/crmSettings";
import { useCrmConfig } from "@/providers/crmConfigContext";
import { lostReasonOptions } from "@/utils/crm/lostReasonUtils";
import { ComboBox } from "@/components/shared/ComboBox";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

/** Lost reason (+ note for "Other") and the deal (type + value), as the target stage needs. */
export function LeadStageChangeFields({ form, askLostReason, askExpectedValue, stage, disabled }) {
  const { picklistOptions } = useCrmConfig();

  return (
    <div className="space-y-4 py-2">
      {askLostReason ? (
        <label className="block text-xs font-semibold text-muted-foreground">
          Lost reason *
          <div className="mt-2">
            <ComboBox
              mode="value"
              value={form.lostReason}
              onChange={form.setLostReason}
              placeholder="Pick a reason"
              options={lostReasonOptions(picklistOptions("lost_reason"), stage)}
              disabled={disabled}
            />
          </div>
        </label>
      ) : null}
      {askLostReason && form.lostReason === OTHER_LOST_REASON ? (
        <label className="block text-xs font-semibold text-muted-foreground">
          Note
          <textarea
            value={form.lostNote}
            onChange={(event) => form.setLostNote(event.target.value)}
            disabled={disabled}
            placeholder="What happened?"
            className={cn(formFieldClassName, "mt-2 min-h-20 resize-none")}
          />
        </label>
      ) : null}
      {askExpectedValue ? (
        <LeadDealValueField
          dealType={form.dealType}
          amount={form.value}
          required
          disabled={disabled}
          onDealTypeChange={form.setDealType}
          onAmountChange={form.setValue}
        />
      ) : null}
    </div>
  );
}
