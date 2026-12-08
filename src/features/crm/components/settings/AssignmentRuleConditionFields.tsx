import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { CrmPicklistType } from "@/features/crm/types/settingsTypes";
import type { AssignmentRuleConditionFieldsProps } from "@/features/settings/types/assignmentRuleComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { MultiSelect } from "@/shared/components/MultiSelect";

export function AssignmentRuleConditionFields({
  values,
  onFieldChange,
  disabled,
}: AssignmentRuleConditionFieldsProps) {
  const { picklistOptions } = useCrmConfig();
  const optionsFor = (type: CrmPicklistType) =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
      <legend className="px-1 text-xs font-semibold text-muted-foreground">
        Conditions (leave empty to match any lead)
      </legend>
      <MultiSelect
        label="Sources"
        value={values.sources}
        onChange={(next) => onFieldChange("sources", next)}
        options={optionsFor("source")}
        placeholder="Any source"
        disabled={disabled}
      />
      <label className="block text-xs font-semibold text-muted-foreground">
        Campaign contains
        <input
          value={values.campaign}
          onChange={(event) => onFieldChange("campaign", event.target.value)}
          placeholder="e.g. diwali"
          disabled={disabled}
          className={formFieldClassName}
        />
      </label>
      <MultiSelect
        label="Cities"
        value={values.cities}
        onChange={(next) => onFieldChange("cities", next)}
        options={optionsFor("city")}
        placeholder="Any city"
        disabled={disabled}
      />
      <MultiSelect
        label="Services"
        value={values.services}
        onChange={(next) => onFieldChange("services", next)}
        options={optionsFor("service")}
        placeholder="Any service"
        disabled={disabled}
      />
    </fieldset>
  );
}
