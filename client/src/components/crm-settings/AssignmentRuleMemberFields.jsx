import { ASSIGNMENT_STRATEGY_OPTIONS } from "@/constants/crm-settings/assignmentRules";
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
        <span className="block text-xs font-semibold text-muted-foreground">Assignment method</span>
        <ComboBox
          value={values.strategy}
          onChange={(next) =>
            next && onFieldChange("strategy", next)
          }
          options={ASSIGNMENT_STRATEGY_OPTIONS}
          disabled={disabled}
          mode="value"
          listTitle="Assignment method"
        />
      </div>

      {isFixed ? (
        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">Member *</span>
          <ComboBox
            value={values.memberIds[0] ?? ""}
            onChange={(next) => next && onFieldChange("memberIds", [next])}
            options={memberOptions}
            disabled={disabled}
            mode="value"
            placeholder="Select member"
            listTitle="Select member"
          />
        </div>
      ) : (
        <div className="space-y-2">
          <MultiSelect
            label="Members *"
            value={values.memberIds}
            onChange={(next) => onFieldChange("memberIds", next)}
            options={memberOptions}
            placeholder="Select members"
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">Anyone on leave is skipped.</p>
        </div>
      )}
    </>
  );
}
