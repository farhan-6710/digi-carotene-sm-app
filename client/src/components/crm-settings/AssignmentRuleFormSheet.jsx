import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AssignmentRuleConditionFields } from "@/components/crm-settings/AssignmentRuleConditionFields";
import { AssignmentRuleMemberFields } from "@/components/crm-settings/AssignmentRuleMemberFields";
import { FormSheet } from "@/components/shared/FormSheet";
import { Switch } from "@/components/ui/switch";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createAssignmentRule, updateAssignmentRule } from "@/services/crm-settings/assignmentRulesService";
import { emptyRuleFormValues, formValuesToRule, ruleToFormValues } from "@/utils/crm-settings/assignmentRules";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits an assignment rule. rule: null adds a new one
export function AssignmentRuleFormSheet({ rule, memberOptions, onClose }) {
  const queryClient = useQueryClient();
  const [savedValues] = useState(() => (rule ? ruleToFormValues(rule) : emptyRuleFormValues()));
  const [values, setValues] = useState(savedValues);

  // Save the rule using the assignment rules API
  const saveMutation = useMutation({
    mutationFn: () =>
      rule ? updateAssignmentRule(rule.id, formValuesToRule(values)) : createAssignmentRule(formValuesToRule(values)),
    onSuccess: () => {
      showToast("success", rule ? "Rule updated." : "Rule added.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  const changeField = (field, value) => setValues({ ...values, [field]: value });

  return (
    <FormSheet
      title={rule ? "Edit assignment rule" : "Add assignment rule"}
      description="Choose who gets new leads without an owner, for example from an import. A new rule comes last; drag it up in the list to use it sooner."
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(values.name.trim())}
      saveLabel={rule ? "Save rule" : "Add rule"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <label className="block text-xs font-semibold text-muted-foreground">
        Rule name *
        <input
          value={values.name}
          onChange={(event) => changeField("name", event.target.value)}
          placeholder="e.g. Meta Ads to the Hyderabad team"
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>

      <AssignmentRuleConditionFields values={values} onFieldChange={changeField} disabled={isSaving} />
      <AssignmentRuleMemberFields
        values={values}
        onFieldChange={changeField}
        disabled={isSaving}
        memberOptions={memberOptions}
      />

      <label className="flex items-center gap-3 text-sm font-medium">
        <Switch
          checked={values.active}
          onCheckedChange={(checked) => changeField("active", checked)}
          disabled={isSaving}
        />
        Active
      </label>
    </FormSheet>
  );
}
