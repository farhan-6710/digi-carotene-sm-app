import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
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
      showToast("success", `"${client.client_name}" deleted.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onDeleted();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => onOpenChange(false),
  });

  return (
    <DeleteConfirmationModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete ${client.client_name}?`}
      description="This cannot be undone. A client who still has projects or plans can't be deleted: make them inactive instead."
      confirmLabel="Delete client"
      loading={deleteMutation.isPending}
      onConfirm={() => deleteMutation.mutate()}
    />
  );
}
