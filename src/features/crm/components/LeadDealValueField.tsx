import { LEAD_DEAL_AMOUNT_LABEL, LEAD_DEAL_TYPE_OPTIONS, LEAD_FIELD_LABEL_CLASS } from "@/features/crm/constants/leadFormOptions";
import type { LeadDealValueFieldProps } from "@/features/crm/types/dialogComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { SegmentedControl } from "@/shared/components/SegmentedControl";

/** Retainer or one-time project, then the matching amount (monthly fee or project total). */
export function LeadDealValueField({ dealType, amount, required, disabled, onDealTypeChange, onAmountChange }: LeadDealValueFieldProps) {
  return (
    <div className={cn(LEAD_FIELD_LABEL_CLASS, "space-y-2")}>
      <span className="block">Deal{required ? " *" : ""}</span>
      <SegmentedControl label="Deal type" items={LEAD_DEAL_TYPE_OPTIONS} value={dealType} onChange={onDealTypeChange} size="sm" />
      <label className="block">
        {LEAD_DEAL_AMOUNT_LABEL[dealType]}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          placeholder={dealType === "retainer" ? "25000" : "150000"}
          disabled={disabled}
          className={cn(formFieldClassName, "mt-2")}
        />
      </label>
    </div>
  );
}
