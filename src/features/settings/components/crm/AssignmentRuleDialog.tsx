import { AssignmentRuleConditionFields } from "@/features/settings/components/crm/AssignmentRuleConditionFields";
import { AssignmentRuleMemberFields } from "@/features/settings/components/crm/AssignmentRuleMemberFields";
import type { AssignmentRuleDialogProps } from "@/features/settings/types/assignmentRuleComponents";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import { Switch } from "@/shared/ui/switch";

export function AssignmentRuleDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving,
  values,
  onFieldChange,
  onSave,
  memberOptions,
}: AssignmentRuleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-xl! flex-col overflow-hidden">
        <DialogHeader className="shrink-0">
          <DialogTitle>{isEditing ? "Edit assignment rule" : "Add assignment rule"}</DialogTitle>
          <DialogDescription>
            Runs on leads created by import or API without an owner. Lowest priority number is checked first; the first match wins.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <label className="block text-xs font-semibold text-muted-foreground">
              Rule name *
              <input
                value={values.name}
                onChange={(event) => onFieldChange("name", event.target.value)}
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
                onChange={(event) => onFieldChange("priority", event.target.value)}
                disabled={isSaving}
                className={formFieldClassName}
              />
            </label>
          </div>

          <AssignmentRuleConditionFields
            values={values}
            onFieldChange={onFieldChange}
            disabled={isSaving}
          />

          <AssignmentRuleMemberFields
            values={values}
            onFieldChange={onFieldChange}
            disabled={isSaving}
            memberOptions={memberOptions}
          />

          <label className="flex items-center gap-3 text-sm font-medium">
            <Switch
              checked={values.active}
              onCheckedChange={(checked) => onFieldChange("active", checked)}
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
          <Button onClick={onSave} disabled={isSaving || !values.name.trim()}>
            {isSaving ? "Saving..." : isEditing ? "Save rule" : "Add rule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
