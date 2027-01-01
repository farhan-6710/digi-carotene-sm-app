import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pause, Play } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateOrganisationStatus } from "@/services/organisation/organisationsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before pausing an active organisation, or before opening a paused one
export function PauseOrganisationDialog({ organisation, onClose }) {
  const queryClient = useQueryClient();
  const { id, organisation_name: name, is_active: isActive } = organisation;

  // Pause or open the organisation using the organisations API
  const statusMutation = useMutation({
    mutationFn: () => updateOrganisationStatus(id, { is_active: !isActive }),
    onSuccess: () => {
      showToast("success", isActive ? `"${name}" paused.` : `"${name}" is open again.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ORGANISATIONS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      icon={isActive ? Pause : Play}
      type={isActive ? "warning" : "default"}
      title={isActive ? `Pause ${name}?` : `Open ${name} again?`}
      description={
        isActive
          ? "Its team and clients can't open their portal, and its share links show nothing. Nothing is lost."
          : "Its team and clients can open their portal again, with everything as it was."
      }
      confirmLabel={isActive ? "Pause" : "Open again"}
      loading={statusMutation.isPending}
      onConfirm={() => statusMutation.mutate()}
    />
  );
}
