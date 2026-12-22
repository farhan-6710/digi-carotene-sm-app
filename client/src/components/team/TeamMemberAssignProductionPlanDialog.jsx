import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProductionPlanMultiSelect } from "@/components/production-plans/ProductionPlanMultiSelect";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { assignMemberToProductionPlan } from "@/services/production-plans/productionPlanTeamMembersService";
import { showToast } from "@/utils/shared/showToast";

// Puts a team member on one or more plans. activePlanIds: the ones they already have, left out of the list
export function TeamMemberAssignProductionPlanDialog({ memberId, open, onOpenChange, activePlanIds }) {
  const queryClient = useQueryClient();
  const [selectedPlanIds, setSelectedPlanIds] = useState([]);

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      setSelectedPlanIds([]);
    }
    onOpenChange(nextOpen);
  };

  // Assign the plans one by one. When one fails, the ones before it are already assigned, so always refresh
  const assignMutation = useMutation({
    mutationFn: async () => {
      for (const planId of selectedPlanIds) await assignMemberToProductionPlan(memberId, planId);
    },
    onSuccess: () => {
      const count = selectedPlanIds.length;
      showToast("success", count > 1 ? `${count} plans assigned successfully.` : "Plan assigned successfully.");
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TEAM_MEMBER_WORK(memberId) });
      handleOpenChange(false);
    },
  });
  const isSaving = assignMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Assign plans</DialogTitle>
          <DialogDescription>
            Choose one or more production plans to add to their active workload.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">
            Production plans
          </span>
          <ProductionPlanMultiSelect
            value={selectedPlanIds}
            onChange={setSelectedPlanIds}
            excludePlanIds={activePlanIds}
            disabled={isSaving}
            placeholder="e.g. August shoot (Bloom Skincare)"
            preload={open}
          />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSaving}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className="rounded-full"
            disabled={selectedPlanIds.length === 0 || isSaving}
            onClick={() => assignMutation.mutate()}
          >
            {isSaving
              ? "Assigning..."
              : selectedPlanIds.length > 1
                ? `Assign ${selectedPlanIds.length} plans`
                : "Assign plan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
