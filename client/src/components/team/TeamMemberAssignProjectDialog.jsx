import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ProjectMultiSelect } from "@/components/projects/ProjectMultiSelect";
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
import { assignMemberToProject } from "@/services/projects/projectTeamMembersService";
import { parseProjectKey } from "@/utils/projects/projectKindUtils";
import { showToast } from "@/utils/shared/showToast";

// Puts a team member on one or more projects. activeProjectIds: the ones they already have, left out of the list
export function TeamMemberAssignProjectDialog({ memberId, open, onOpenChange, activeProjectIds }) {
  const queryClient = useQueryClient();
  const [selectedProjectIds, setSelectedProjectIds] = useState([]);

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      setSelectedProjectIds([]);
    }
    onOpenChange(nextOpen);
  };

  // Assign the projects one by one. When one fails, the ones before it are already assigned, so always refresh
  const assignMutation = useMutation({
    mutationFn: async () => {
      for (const key of selectedProjectIds) {
        const { kind, id } = parseProjectKey(key);
        await assignMemberToProject(kind, memberId, id);
      }
    },
    onSuccess: () => {
      const count = selectedProjectIds.length;
      showToast("success", count > 1 ? `${count} projects assigned successfully.` : "Project assigned successfully.");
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
          <DialogTitle>Assign projects</DialogTitle>
          <DialogDescription>
            Choose social media and/or development projects. Groups appear in the
            dropdown. Managers are set on the project itself.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <span className="block text-xs font-semibold text-muted-foreground">
            Projects
          </span>
          <ProjectMultiSelect
            value={selectedProjectIds}
            onChange={setSelectedProjectIds}
            excludeProjectIds={activeProjectIds}
            disabled={isSaving}
            placeholder="e.g. Summer Campaign (Bloom Skincare)"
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
            disabled={selectedProjectIds.length === 0 || isSaving}
            onClick={() => assignMutation.mutate()}
          >
            {isSaving
              ? "Assigning..."
              : selectedProjectIds.length > 1
                ? `Assign ${selectedProjectIds.length} projects`
                : "Assign project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
