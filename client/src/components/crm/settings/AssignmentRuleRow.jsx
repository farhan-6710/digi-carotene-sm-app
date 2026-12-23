import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ASSIGNMENT_STRATEGY_LABELS } from "@/constants/crm/assignmentRules";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updateAssignmentRuleStatus } from "@/services/crm/assignmentRulesService";
import { describeRuleConditions } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// One assignment rule: its priority, conditions, members and the on/off switch
export function AssignmentRuleRow({ rule, readOnly, members, onEdit, onDelete }) {
  const queryClient = useQueryClient();
  const { picklistLabel } = useCrmConfig();
  const memberNames = rule.member_ids.map(
    (id) => members.find((member) => member.id === id)?.member_name ?? "Removed member",
  );

  // Switch the rule on or off using the assignment rules API
  const statusMutation = useMutation({
    mutationFn: (active) => updateAssignmentRuleStatus(rule.id, active),
    onSuccess: (_answer, active) => {
      showToast("success", `"${rule.name}" ${active ? "activated" : "paused"}.`);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES });
    },
    onError: (error) => showToast("error", error.message),
  });
  const disabled = readOnly || statusMutation.isPending;

  return (
    <li className="flex flex-wrap items-start justify-between gap-3 py-3">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-medium text-foreground">
          <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs tabular-nums text-muted-foreground">
            #{rule.priority}
          </span>
          {rule.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {describeRuleConditions(rule, picklistLabel)}
        </p>
        <p className="text-xs text-muted-foreground">
          {ASSIGNMENT_STRATEGY_LABELS[rule.strategy]} → {memberNames.join(", ") || "No members"}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <Switch
          checked={rule.active}
          onCheckedChange={(active) => statusMutation.mutate(active)}
          disabled={disabled}
          aria-label={`${rule.name} active`}
        />
        {readOnly ? null : (
          <>
            <Button type="button" variant="ghost" size="icon" className="size-9" onClick={onEdit} disabled={disabled} aria-label={`Edit ${rule.name}`}>
              <Pencil className="size-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="size-9 text-destructive" onClick={onDelete} disabled={disabled} aria-label={`Delete ${rule.name}`}>
              <Trash2 className="size-4" />
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
