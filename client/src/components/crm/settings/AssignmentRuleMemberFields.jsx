import { ASSIGNMENT_STRATEGY_OPTIONS } from "@/constants/crm/assignmentRules";
import { ComboBox } from "@/components/shared/ComboBox";
import { MultiSelect } from "@/components/shared/MultiSelect";

// How a rule picks somebody: always one member, or several who take turns
export function AssignmentRuleMemberFields({
  values,
  onFieldChange,
  disabled,
  memberOptions,
}) {
  const isFixed = values.strategy === "fixed";

  return (
    <>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Who gets the lead</span>
        <ComboBox
          value={values.strategy}
          onChange={(next) =>
            next && onFieldChange("strategy", next)
          }
          options={ASSIGNMENT_STRATEGY_OPTIONS}
          disabled={disabled}
          mode="value"
          listTitle="Who gets the lead"
        />
      </div>

      {isFixed ? (
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">Member *</span>
          <ComboBox
            value={values.memberIds[0] ?? ""}
            onChange={(next) => onFieldChange("memberIds", next ? [next] : [])}
            options={memberOptions}
            disabled={disabled}
            mode="value"
            placeholder="Select member"
            listTitle="Select member"
          />
        </div>
      ) : (
        <MultiSelect
          label="Members * (anyone on leave is skipped)"
          value={values.memberIds}
          onChange={(next) => onFieldChange("memberIds", next)}
          options={memberOptions}
          placeholder="Select members"
          disabled={disabled}
        />
      )}
    </>
  );
}
