import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateLeadsInBulk } from "@/services/leads/leadsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a lead, then shows the deleted leads
export function DeleteLeadDialog({ lead, open, onClose }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Delete the lead using the leads API
  const deleteMutation = useMutation({
    mutationFn: () => updateLeadsInBulk({ ids: [lead.id], action: "delete" }),
    onSuccess: ({ changed }) => {
      if (!changed) {
        showToast("error", "This lead could not be deleted. Reload the page.");
        return;
      }
      showToast("success", "Lead deleted.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
      navigate(`${LEADS_PATH}?deleted=1`);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onClose}
      title="Delete this lead?"
      description="An admin can restore this lead under More, Deleted leads."
      confirmLabel="Delete"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
