import { ASSIGNMENT_STRATEGY_OPTIONS } from "@/features/settings/constants/assignmentRules";
import type { AssignmentRuleMemberFieldsProps } from "@/features/settings/types/assignmentRuleComponents";
import type { AssignmentRuleFormValues } from "@/features/settings/types/types";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";

/** Strategy picker plus one member (fixed) or many (rotation). */
export function AssignmentRuleMemberFields({
  values,
  onFieldChange,
  disabled,
  memberOptions,
}: AssignmentRuleMemberFieldsProps) {
  const isFixed = values.strategy === "fixed";

  return (
    <>
      <div className="space-y-2">
        <span className="block text-xs font-semibold text-muted-foreground">Strategy</span>
        <ComboBox
          value={values.strategy}
          onChange={(next) =>
            next && onFieldChange("strategy", next as AssignmentRuleFormValues["strategy"])
          }
          options={ASSIGNMENT_STRATEGY_OPTIONS}
          disabled={disabled}
          mode="value"
          listTitle="Select strategy"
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
          label="Members * (rotation skips anyone on leave)"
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
