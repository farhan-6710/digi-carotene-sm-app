import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { LEADS_MANAGEMENT_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateLeadsInBulk } from "@/services/crm/leadsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before removing a lead, then shows the deleted leads
export function DeleteLeadDialog({ lead, open, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Remove the lead using the leads API
  const deleteMutation = useMutation({
    mutationFn: () => updateLeadsInBulk({ ids: [lead.id], action: "delete" }),
    onSuccess: ({ changed }) => {
      if (!changed) {
        showToast("error", "This lead could not be removed. Reload the page.");
        return;
      }
      showToast("success", "Lead removed.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
      navigate(`${LEADS_MANAGEMENT_PATH}?deleted=1`);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onClose}
      title="Remove this lead?"
      description="It moves to Deleted, where an admin can restore it."
      confirmLabel="Remove"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
