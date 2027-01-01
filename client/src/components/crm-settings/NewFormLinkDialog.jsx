import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link2 } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createFormLink } from "@/services/crm-settings/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before the public form gets a new link, because the old one stops working
export function NewFormLinkDialog({ open, onClose }) {
  const queryClient = useQueryClient();

  // Make the link using the CRM settings API
  const linkMutation = useMutation({
    mutationFn: createFormLink,
    onSuccess: (savedSettings) => {
      showToast("success", "The form has a new link.");
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings: savedSettings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onClose}
      icon={Link2}
      title="Make a new link?"
      description="The old link stops working at once, everywhere you shared it."
      confirmLabel="Make a new link"
      confirmVariant="destructive"
      loading={linkMutation.isPending}
      onConfirm={() => linkMutation.mutate()}
    />
  );
}
