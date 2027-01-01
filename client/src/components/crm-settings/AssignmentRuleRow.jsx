import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { ASSIGNMENT_STRATEGY_LABELS } from "@/constants/crm-settings/assignmentRules";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { updateAssignmentRuleStatus } from "@/services/crm-settings/assignmentRulesService";
import { describeRuleConditions } from "@/utils/crm-settings/assignmentRules";
import { showToast } from "@/utils/shared/showToast";

// One assignment rule: its place, conditions, members and the on/off switch. number: 1 is checked first
export function AssignmentRuleRow({ rule, number, readOnly, members, onEdit, onDelete }) {
  const queryClient = useQueryClient();
  const { picklistLabel } = useCrmSettings();
  const memberNames = rule.member_ids.map(
    (id) => members.find((member) => member.id === id)?.member_name ?? "Removed member",
  );

  // Switch the rule on or off using the assignment rules API
  const statusMutation = useMutation({
    mutationFn: (active) => updateAssignmentRuleStatus(rule.id, active),
    onSuccess: (_answer, active) => {
      showToast("success", `"${rule.name}" is ${active ? "on" : "off"}.`);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES });
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-1 [overflow-wrap:anywhere]">
        <p className="font-semibold">
          <span className="mr-2 text-muted-foreground tabular-nums">{number}.</span>
          {rule.name}
        </p>
        <p className="text-xs text-muted-foreground">{describeRuleConditions(rule, picklistLabel)}</p>
        <p className="text-xs text-muted-foreground">
          {ASSIGNMENT_STRATEGY_LABELS[rule.strategy]}: {memberNames.join(", ") || "nobody yet"}
        </p>
      </div>
      {readOnly ? (
        <StatusLabel label={rule.active ? "On" : "Off"} isOn={rule.active} />
      ) : (
        <div className="flex items-center gap-2">
          <Switch
            checked={rule.active}
            onCheckedChange={(active) => statusMutation.mutate(active)}
            disabled={statusMutation.isPending}
            aria-label={`Active: ${rule.name}`}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon-sm" aria-label={`More for ${rule.name}`}>
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onSelect={onEdit}>
                <Pencil aria-hidden="true" /> Edit rule
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onSelect={onDelete}>
                <Trash2 aria-hidden="true" /> Delete rule
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
}
