import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProductionPlanMultiSelect } from "@/components/production-plans/ProductionPlanMultiSelect";
import { FormSheet } from "@/components/shared/FormSheet";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createPlanAssignment } from "@/services/production-plans/planAssignmentsService";
import { showToast } from "@/utils/shared/showToast";

// Puts a team member on one or more production plans. currentPlanIds: the ones they already have, left out of the list
export function AssignPlansSheet({ member, currentPlanIds, onClose }) {
  const queryClient = useQueryClient();
  const [planIds, setPlanIds] = useState([]);

  // Assign the plans one by one. Those that are saved leave the field, so a second try does not send them again
  const assignMutation = useMutation({
    mutationFn: async () => {
      for (const planId of planIds) {
        await createPlanAssignment(member.id, planId);
        setPlanIds((ids) => ids.filter((other) => other !== planId));
      }
    },
    onSuccess: () => {
      showToast("success", `Plans assigned to ${member.member_name}.`);
      onClose();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBER_WORK(member.id) }),
  });

  return (
    <FormSheet
      title="Assign plans"
      description={`Choose the plans ${member.member_name} works on. To make them manager or shoot incharge, edit the plan.`}
      hasUnsavedChanges={planIds.length > 0}
      isSaving={assignMutation.isPending}
      canSave={planIds.length > 0}
      saveLabel="Assign"
      onSave={() => assignMutation.mutate()}
      onClose={onClose}
    >
      <div className="space-y-2">
        <span className={FIELD_LABEL_CLASS}>Production plans</span>
        <ProductionPlanMultiSelect
          value={planIds}
          onChange={setPlanIds}
          excludePlanIds={currentPlanIds}
          disabled={assignMutation.isPending}
        />
      </div>
    </FormSheet>
  );
}
