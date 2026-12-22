import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteClient } from "@/services/clients/clientsService";
import { showToast } from "@/utils/shared/showToast";

// Asks before deleting a client
export function DeleteClientDialog({ client, open, onOpenChange, onDeleted }) {
  const queryClient = useQueryClient();

  // Delete the client, then refresh every page that shows it
  const deleteMutation = useMutation({
    mutationFn: () => deleteClient(client.id),
    onSuccess: () => {
      showToast("success", `"${client.client_name}" removed successfully.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title="Remove client?"
      description="This permanently deletes the client. Remove linked projects first."
      confirmLabel="Remove client"
      confirmVariant="destructive"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
