import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteAssignmentRule } from "@/services/crm/assignmentRulesService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting an assignment rule. It is open while there is a rule
export function DeleteAssignmentRuleDialog({ rule, onClose }) {
  const queryClient = useQueryClient();

  // Delete the rule using the assignment rules API
  const deleteMutation = useMutation({
    mutationFn: () => deleteAssignmentRule(rule.id),
    onSuccess: () => {
      showToast("success", `"${rule.name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ASSIGNMENT_RULES });
      onClose();
    },
    onError: (error) => {
      showToast("error", error.message);
      onClose();
    },
  });

  return (
    <ConfirmationModal
      open={rule !== null}
      onOpenChange={onClose}
      title="Delete assignment rule?"
      description={`"${rule?.name ?? ""}" will stop routing leads. Existing owners are not changed.`}
      confirmLabel="Delete rule"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
