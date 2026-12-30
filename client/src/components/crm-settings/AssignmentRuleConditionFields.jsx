import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { MultiSelect } from "@/components/shared/MultiSelect";

// Which leads an assignment rule is for: source, campaign, city and service
export function AssignmentRuleConditionFields({
  values,
  onFieldChange,
  disabled,
}) {
  const { picklistOptions } = useCrmSettings();
  const optionsFor = (type) =>
    picklistOptions(type).map((item) => ({ value: item.key, label: item.label }));

  return (
    <fieldset className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
      <legend className="px-1 text-xs font-semibold text-muted-foreground">
        Conditions
      </legend>
      <p className="text-xs text-muted-foreground sm:col-span-2">Leave empty to match any lead.</p>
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
