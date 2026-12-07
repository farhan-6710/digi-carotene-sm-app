import type { AssignmentRule } from "@/features/crm/types/settingsTypes";
import type { AssignmentRuleFormValues } from "@/features/settings/types/types";

export type RuleFieldChange = <K extends keyof AssignmentRuleFormValues>(
  field: K,
  value: AssignmentRuleFormValues[K],
) => void;

export type AssignmentRuleConditionFieldsProps = {
  values: AssignmentRuleFormValues;
  onFieldChange: RuleFieldChange;
  disabled: boolean;
};

export type AssignmentRuleDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving: boolean;
  values: AssignmentRuleFormValues;
  onFieldChange: RuleFieldChange;
  onSave: () => void;
  memberOptions: { value: string; label: string }[];
};

export type AssignmentRuleRowProps = {
  rule: AssignmentRule;
  readOnly: boolean;
  disabled: boolean;
  memberName: (id: string) => string | undefined;
  onEdit: () => void;
  onDelete: () => void;
  onSetActive: (active: boolean) => void;
};

export type AssignmentRuleMemberFieldsProps = AssignmentRuleConditionFieldsProps &
  Pick<AssignmentRuleDialogProps, "memberOptions">;
