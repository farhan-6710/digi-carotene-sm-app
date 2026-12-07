import { useCallback } from "react";

import { parseProjectKey } from "@/features/sm-projects/utils/projectKindUtils";
import type { TeamMemberActionsOptions } from "@/features/team-management/types/types";
import { assignMemberToProject, endProjectAssignment } from "@/services/projects/projectTeamMembersService";
import { useAsyncAction } from "@/shared/hooks/useAsyncAction";

/** Assign a member to projects (encoded `kind:id` keys) or end one of their seats. */
export function useTeamMemberProjectActions({ memberId, reload, setError }: TeamMemberActionsOptions) {
  const { isRunning, run } = useAsyncAction(setError);

  const assignProject = useCallback(
    async (projectKeys: string[]) => {
      if (!memberId || projectKeys.length === 0) return;
      await run(
        async () => {
          try {
            for (const key of projectKeys) {
              const parsed = parseProjectKey(key);
              if (!parsed) throw new Error("Invalid project selection.");
              await assignMemberToProject(parsed.kind, memberId, parsed.id);
            }
          } finally {
            // Reload on failure too: earlier projects in the list may already be assigned.
            await reload();
          }
          return projectKeys.length > 1
            ? `${projectKeys.length} projects assigned successfully.`
            : "Project assigned successfully.";
        },
        { errorMessage: "Failed to assign project." },
      );
    },
    [memberId, reload, run],
  );

  const endAssignment = useCallback(
    async (assignmentKey: string) => {
      const parsed = parseProjectKey(assignmentKey);
      if (!parsed) {
        setError("Invalid assignment.");
        return;
      }
      await run(
        async () => {
          await endProjectAssignment(parsed.kind, parsed.id);
          await reload();
          return "Project assignment ended successfully.";
        },
        { errorMessage: "Failed to end assignment." },
      );
    },
    [reload, run, setError],
  );

  return { isSaving: isRunning, assignProject, endAssignment };
}
