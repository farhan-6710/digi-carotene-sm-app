import { LEAD_DEAL_AMOUNT_LABEL, LEAD_DEAL_TYPE_OPTIONS } from "@/constants/leads/leadFormOptions";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { ViewSwitch } from "@/components/shared/ViewSwitch";

// Retainer or one-time project, then the matching amount (monthly fee or project total)
export function LeadDealValueField({ dealType, amount, required, disabled, onDealTypeChange, onAmountChange }) {
  return (
    <div className="space-y-section">
      <div className="space-y-2">
        <span className={FIELD_LABEL_CLASS}>Deal value{required ? " *" : ""}</span>
        <ViewSwitch label="Deal type" items={LEAD_DEAL_TYPE_OPTIONS} value={dealType} onChange={onDealTypeChange} />
      </div>
      <label className={FIELD_LABEL_CLASS}>
        {LEAD_DEAL_AMOUNT_LABEL[dealType]}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          placeholder={dealType === "retainer" ? "25000" : "150000"}
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
    </div>
  );
}
