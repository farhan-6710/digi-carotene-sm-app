import { OTHER_LOST_REASON } from "@/features/crm/constants/crmSettings";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStageChangeFieldsProps } from "@/features/crm/types/dialogComponents";
import { lostReasonOptions } from "@/features/crm/utils/lostReasonUtils";
import { ComboBox } from "@/shared/components/ComboBox";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";

/** Lost reason (+ note for "Other") and expected monthly value, as the target stage needs. */
export function LeadStageChangeFields({ form, askLostReason, askExpectedValue, stage, disabled }: LeadStageChangeFieldsProps) {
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
        <label className="block text-xs font-semibold text-muted-foreground">
          Expected monthly value (₹) *
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={form.value}
            onChange={(event) => form.setValue(event.target.value)}
            disabled={disabled}
            placeholder="25000"
            className={cn(formFieldClassName, "mt-2")}
          />
        </label>
      ) : null}
    </div>
  );
}
