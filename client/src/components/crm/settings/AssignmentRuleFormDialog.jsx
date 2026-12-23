import { useIsMutating } from "@tanstack/react-query";

import { AssignmentRuleForm } from "@/components/crm/settings/AssignmentRuleForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";

// Adds or edits an assignment rule. rule: null adds a new one
export function AssignmentRuleFormDialog({ rule, newPriority, memberOptions, open, onOpenChange }) {
  // Closing while it saves would hide what happened
  const isSaving = useIsMutating({ mutationKey: SAVE_FORM }) > 0;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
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
