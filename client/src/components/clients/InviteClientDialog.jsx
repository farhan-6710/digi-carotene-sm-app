import { useMutation } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { inviteClient } from "@/services/clients/clientsService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { showToast } from "@/utils/shared/showToast";

// Asks before emailing a client a sign-in link for the portal
export function InviteClientDialog({ client, open, onOpenChange }) {
  // Send the invite using the clients API. The server takes the email from the client
  const inviteMutation = useMutation({
    mutationFn: () =>
      inviteClient(client.id, { redirect_to: `${window.location.origin}${buildAuthUrl(AUTH_FORM_TYPES.login)}` }),
    onSuccess: () => showToast("success", `Invite sent to ${client.email}.`),
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Invite to portal?"
      description={`This emails a sign-in link for the client portal to ${client.email}.`}
      confirmLabel="Send invite"
      loading={inviteMutation.isPending}
      onConfirm={() => inviteMutation.mutate()}
    />
  );
}
