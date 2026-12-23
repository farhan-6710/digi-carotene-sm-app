import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AssignmentRuleConditionFields } from "@/components/crm/settings/AssignmentRuleConditionFields";
import { AssignmentRuleMemberFields } from "@/components/crm/settings/AssignmentRuleMemberFields";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createAssignmentRule, updateAssignmentRule } from "@/services/crm/assignmentRulesService";
import { emptyRuleFormValues, formValuesToRule, ruleToFormValues } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside AssignmentRuleFormDialog. rule: null adds a new one
export function AssignmentRuleForm({ rule, newPriority, memberOptions, onClose }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState(() => (rule ? ruleToFormValues(rule) : emptyRuleFormValues(newPriority)));

  // Save the rule using the assignment rules API
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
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
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{rule ? "Edit assignment rule" : "Add assignment rule"}</DialogTitle>
        <DialogDescription>
          Runs on leads created by import or API without an owner. Lowest priority number is checked first; the first
          match wins.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
          <label className="block text-xs font-semibold text-muted-foreground">
            Rule name *
            <input
              value={values.name}
              onChange={(event) => changeField("name", event.target.value)}
              placeholder="e.g. Meta Ads → Hyderabad team"
              disabled={isSaving}
              className={formFieldClassName}
            />
          </label>
          <label className="block text-xs font-semibold text-muted-foreground">
            Priority
            <input
              type="number"
              value={values.priority}
              onChange={(event) => changeField("priority", event.target.value)}
              disabled={isSaving}
              className={formFieldClassName}
            />
          </label>
        </div>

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
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={isSaving || !values.name.trim()}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : rule ? "Save rule" : "Add rule"}
        </Button>
      </DialogFooter>
    </>
  );
}
