import { useMutation, useQueryClient } from "@tanstack/react-query";

import { BulkDeleteBar } from "@/components/shared/BulkDeleteBar";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteClientsByIds } from "@/services/clients/clientsService";
import { showToast } from "@/utils/shared/showToast";

// How many clients are selected, with the buttons to clear or delete them
export function DeleteClientsBar({ selectedIds, onClear }) {
  const queryClient = useQueryClient();

  // Delete the selected clients. When one fails, the ones before it are already gone, so always refresh
  const deleteMutation = useMutation({
    mutationFn: () => deleteClientsByIds(selectedIds),
    onSuccess: () => {
      showToast("success", "Selected clients deleted.");
      onClear();
    },
    onError: (error) => showToast("error", error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS }),
  });

  return (
    <BulkDeleteBar
      selectedCount={selectedIds.length}
      singularLabel="client"
      pluralLabel="clients"
      isDeleting={deleteMutation.isPending}
      onClear={onClear}
      onConfirmDelete={() => deleteMutation.mutateAsync()}
    />
  );
}
