import { Pencil, Trash2 } from "lucide-react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import { ASSIGNMENT_STRATEGY_LABELS } from "@/features/settings/constants/assignmentRules";
import type { AssignmentRuleRowProps } from "@/features/settings/types/assignmentRuleComponents";
import { describeRuleConditions } from "@/features/settings/utils/crmSettingsUtils";
import { Button } from "@/shared/ui/button";
import { Switch } from "@/shared/ui/switch";

export function AssignmentRuleRow({
  rule,
  readOnly,
  disabled,
  memberName,
  onEdit,
  onDelete,
  onSetActive,
}: AssignmentRuleRowProps) {
  const { picklistLabel } = useCrmConfig();
  const members = rule.member_ids.map((id) => memberName(id) ?? "Removed member").join(", ");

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
          {ASSIGNMENT_STRATEGY_LABELS[rule.strategy]} → {members || "No members"}
        </p>
      </div>
      <div className="flex items-center gap-1">
        <Switch
          checked={rule.active}
          onCheckedChange={onSetActive}
          disabled={readOnly || disabled}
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
