import { requiresBackdatedPostApproval } from "@/features/post-approvals/utils/postApprovalRules";
import type { PostFormValues, PostSaveStep } from "@/features/posts-management/types/postForm";
import { postFormToPayload } from "@/features/posts-management/utils/postFormPayloadUtils";
import type { ProjectListItem } from "@/features/sm-projects/types/types";
import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import type { Result } from "@/shared/types/result";

export const APPROVAL_SENT_MESSAGE = "Approval request sent to the project manager and admins.";

/**
 * Turns validated form values into save steps. Each post must be on a project the user can see.
 * New backdated posts by an executive need approval (edits never do).
 */
export function planPostSaves(
  valuesList: PostFormValues[],
  context: { projects: ProjectListItem[]; teamRole: TeamMemberRole | null; teamMemberId: string | null; isEditing: boolean },
): Result<PostSaveStep[]> {
  if (context.projects.length === 0) return { ok: false, error: "Create a project before adding posts." };

  const steps: PostSaveStep[] = [];
  for (const values of valuesList) {
    const project = context.projects.find((row) => row.id === values.projectId);
    if (!project) return { ok: false, error: "Please select a valid project or create one first." };

    const payload = { ...postFormToPayload(values), projectId: project.id };
    const needsApproval = !context.isEditing && requiresBackdatedPostApproval(context.teamRole, payload.toBePostedOn);
    if (needsApproval && !context.teamMemberId) {
      return { ok: false, error: "Your team member profile is required to request approval." };
    }
    steps.push({ payload, needsApproval });
  }
  return { ok: true, value: steps };
}

/** Toast after saving several draft days. */
export function draftDaysSavedToast(created: number, requested: number): { type: "success" | "info"; message: string } {
  if (requested === 0) {
    return { type: "success", message: created > 1 ? `${created} posts added successfully.` : "Post added successfully." };
  }
  if (created === 0) {
    return {
      type: "info",
      message:
        requested > 1 ? `${requested} approval requests sent to the project manager and admins.` : APPROVAL_SENT_MESSAGE,
    };
  }
  return { type: "success", message: `Added ${created} post${created === 1 ? "" : "s"}; ${requested} need approval.` };
}
