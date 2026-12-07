import { LEAD_SCORE_OPTIONS } from "@/features/crm/constants/leadFormOptions";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDialogFieldsProps } from "@/features/crm/types/components";
import type { LeadScore } from "@/features/crm/types/types";
import { needsExpectedValue } from "@/features/crm/utils/leadStageUtils";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { cn } from "@/shared/lib/utils";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";
import { TagInput } from "@/shared/components/TagInput";

const fieldLabel = "block text-xs font-semibold text-muted-foreground";

/** Service interest · Expected value · Industry · City · Score · Tags · First note. */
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
      <label className={fieldLabel}>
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
      <div className={fieldLabel}>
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
      <div className={fieldLabel}>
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
      <div className={fieldLabel}>
        <span>Score (optional)</span>
        <div className="mt-2">
          <ComboBox
            value={values.leadScore === null ? "" : String(values.leadScore)}
            onChange={(score) => onFieldChange("leadScore", score ? (Number(score) as LeadScore) : null)}
            options={LEAD_SCORE_OPTIONS}
            placeholder="No score"
            listTitle="Score"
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
        <label className={cn(fieldLabel, "sm:col-span-2")}>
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
