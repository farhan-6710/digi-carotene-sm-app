import { LEAD_FIELD_LABEL_CLASS } from "@/features/crm/constants/leadFormOptions";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDialogFieldsProps } from "@/features/crm/types/components";
import { needsExpectedValue } from "@/features/crm/utils/leadStageUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";
import { TagInput } from "@/shared/components/TagInput";

/** Service interest · Expected value · Industry · City · Tags · First note. */
export function LeadDialogDetailFields({
  values,
  onFieldChange,
  isEditing,
  disabled = false,
}: LeadDialogFieldsProps) {
  const { picklistOptions } = useCrmConfig();
  const toOptions = (type: "service" | "industry" | "city") =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <>
      <div className="sm:col-span-2">
        <MultiSelect
          label="Service interest"
          value={values.serviceInterest}
          onChange={(services) => onFieldChange("serviceInterest", services)}
          options={toOptions("service")}
          placeholder="Pick services"
          disabled={disabled}
        />
      </div>
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Expected monthly value (₹){needsExpectedValue(values.stage) ? " *" : ""}
        <input
          type="number"
          inputMode="decimal"
          min={0}
          value={values.expectedValue}
          onChange={(event) => onFieldChange("expectedValue", event.target.value)}
          placeholder="25000"
          className={formFieldClassName}
          disabled={disabled}
        />
      </label>
      <div className={LEAD_FIELD_LABEL_CLASS}>
        <span>Industry</span>
        <div className="mt-2">
          <ComboBox
            value={values.industry}
            onChange={(industry) => onFieldChange("industry", industry)}
            options={toOptions("industry")}
            placeholder="Pick an industry"
            listTitle="Industry"
            disabled={disabled}
            openDownward
          />
        </div>
      </div>
      <div className={LEAD_FIELD_LABEL_CLASS}>
        <span>City</span>
        <div className="mt-2">
          <ComboBox
            mode="text"
            value={values.city}
            onChange={(city) => onFieldChange("city", city)}
            options={toOptions("city").map((option) => ({ ...option, value: option.label }))}
            placeholder="Hyderabad"
            listTitle="City"
            disabled={disabled}
            openDownward
          />
        </div>
      </div>
      <div className="sm:col-span-2">
        <TagInput
          id="lead-tags"
          label="Tags"
          value={values.tags}
          onChange={(tags) => onFieldChange("tags", tags)}
          disabled={disabled}
          placeholder="Type a tag and press Enter"
        />
      </div>
      {!isEditing ? (
        <label className={cn(LEAD_FIELD_LABEL_CLASS, "sm:col-span-2")}>
          First note
          <textarea
            value={values.firstNote}
            onChange={(event) => onFieldChange("firstNote", event.target.value)}
            placeholder="What did they ask for?"
            className={cn(formFieldClassName, "min-h-20 resize-none")}
            disabled={disabled}
          />
        </label>
      ) : null}
    </>
  );
}
