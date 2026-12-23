import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { ComboBox } from "@/components/shared/ComboBox";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { TagInput } from "@/components/shared/TagInput";
import { LEAD_FIELD_LABEL_CLASS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";

const TEXT_FIELDS = [
  { field: "company", label: "Company", placeholder: "Sharma Interiors" },
  { field: "website", label: "Website", placeholder: "sharmainteriors.in", inputMode: "url" },
  { field: "campaign", label: "Campaign", placeholder: "Diwali offer" },
];

// What is good to know about a lead but can wait
export function LeadFormDetailFields({ values, onFieldChange, isEditing, disabled }) {
  const { picklistOptions } = useCrmConfig();
  const toOptions = (type) => picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <>
      <MultiSelect
        label="Services they want"
        value={values.serviceInterest}
        onChange={(services) => onFieldChange("serviceInterest", services)}
        options={toOptions("service")}
        placeholder="Pick services"
        disabled={disabled}
      />
      {TEXT_FIELDS.map(({ field, label, ...inputProps }) => (
        <label key={field} className={LEAD_FIELD_LABEL_CLASS}>
          {label}
          <input
            {...inputProps}
            value={values[field]}
            onChange={(event) => onFieldChange(field, event.target.value)}
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
      ))}
      <LeadSelectField
        label="Industry"
        value={values.industry}
        onChange={(industry) => onFieldChange("industry", industry)}
        options={toOptions("industry")}
        disabled={disabled}
      />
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
      <TagInput
        id="lead-tags"
        label="Tags"
        value={values.tags}
        onChange={(tags) => onFieldChange("tags", tags)}
        disabled={disabled}
        placeholder="Type a tag and press Enter"
      />
      {isEditing ? null : (
        <label className={LEAD_FIELD_LABEL_CLASS}>
          First note
          <textarea
            value={values.firstNote}
            onChange={(event) => onFieldChange("firstNote", event.target.value)}
            placeholder="What did they ask for?"
            rows={3}
            className={formFieldClassName}
            disabled={disabled}
          />
        </label>
      )}
    </>
  );
}
