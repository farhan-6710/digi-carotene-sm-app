import { LeadDealValueField } from "@/components/leads/LeadDealValueField";
import { LeadSelectField } from "@/components/shared/SelectField";
import { OTHER_LOST_REASON } from "@/constants/crm-settings/crmSettings";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/leads/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmConfig } from "@/hooks/crm-settings/useCrmSettings";
import { lostReasonOptions, needsExpectedValue, needsLostReason } from "@/utils/leads/leadStageRules";

// The stage, right below it what that stage asks for (why the lead is lost), and the deal value
export function LeadFormStageFields({ values, onFieldChange, disabled }) {
  const { stages, picklistOptions } = useCrmConfig();
  const isLost = needsLostReason(values.stage);

  return (
    <>
      <LeadSelectField
        label="Stage *"
        value={values.stage}
        onChange={(stage) => stage && onFieldChange("stage", stage)}
        options={stages.map((item) => ({ value: item.key, label: item.label }))}
        disabled={disabled}
      />
      {isLost ? (
        <LeadSelectField
          label="Lost reason *"
          value={values.lostReason}
          onChange={(reason) => onFieldChange("lostReason", reason)}
          options={lostReasonOptions(picklistOptions("lost_reason"), values.stage)}
          disabled={disabled}
        />
      ) : null}
      {isLost && values.lostReason === OTHER_LOST_REASON ? (
        <label className={LEAD_FIELD_LABEL_CLASS}>
          Lost note
          <input
            value={values.lostNote}
            onChange={(event) => onFieldChange("lostNote", event.target.value)}
            placeholder="What happened?"
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
      ) : null}
      <LeadDealValueField
        dealType={values.dealType}
        amount={values.expectedValue}
        required={needsExpectedValue(values.stage)}
        disabled={disabled}
        onDealTypeChange={(dealType) => onFieldChange("dealType", dealType)}
        onAmountChange={(amount) => onFieldChange("expectedValue", amount)}
      />
    </>
  );
}
