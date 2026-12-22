import { AssignmentRuleForm } from "@/components/crm/settings/AssignmentRuleForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

// Adds or edits an assignment rule. rule: null adds a new one
export function AssignmentRuleDialog({ rule, newPriority, memberOptions, open, onOpenChange }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-xl! flex-col overflow-hidden">
        {/* key: another rule starts with a fresh form */}
        <AssignmentRuleForm
          key={rule?.id ?? "new"}
          rule={rule}
          newPriority={newPriority}
          memberOptions={memberOptions}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
