import { useMutation } from "@tanstack/react-query";
import { Mail } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { inviteTeamMember } from "@/services/team/teamMembersService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";

// Asks before emailing a team member a sign-in link for the portal
export function InviteTeamMemberDialog({ member, open, onOpenChange }) {
  // Send the invite using the team members API. The server takes the email from the team member
  const inviteMutation = useMutation({
    mutationFn: () =>
      inviteTeamMember(member.id, { redirect_to: `${getSiteOrigin()}${buildAuthUrl(AUTH_FORM_TYPES.login)}` }),
    onSuccess: () => showToast("success", `Invite sent to ${member.email}.`),
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      icon={Mail}
      title="Invite to portal?"
      description={`This emails a sign-in link for the team portal to ${member.email}.`}
      confirmLabel="Send invite"
      loading={inviteMutation.isPending}
      onConfirm={() => inviteMutation.mutate()}
    />
  );
}
