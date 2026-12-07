import { useCallback } from "react";

import type {
  ClientFormField,
  ClientFormValues,
  UseClientDialogOptions,
} from "@/features/clients-management/types/clientForm";
import type { Client } from "@/features/clients-management/types/types";
import {
  clientToFormValues,
  emptyClientFormValues,
  toClientInput,
  validateClientForm,
} from "@/features/clients-management/utils/clientFormUtils";
import { createClient, deleteClient, updateClient } from "@/services/clients/clientsService";
import { useFormDialogState } from "@/shared/hooks/useFormDialogState";

export function useClientDialog({ reload, setError }: UseClientDialogOptions) {
  const form = useFormDialogState<ClientFormValues>({
    emptyValues: emptyClientFormValues,
    reload,
    setError,
    saveErrorMessage: "Failed to save client.",
    deleteErrorMessage: "Failed to delete client.",
  });
  const { values, setValues, editingId, runSave, runRemove, openAdd, openEdit } = form;

  const onFieldChange = useCallback(
    <K extends ClientFormField>(field: K, value: ClientFormValues[K]) => {
      setValues((current) => ({ ...current, [field]: value }));
    },
    [setValues],
  );

  const saveClient = useCallback(async () => {
    const validationError = validateClientForm(values);
    if (validationError) {
      setError(validationError);
      return;
    }
    await runSave(async () => {
      const input = toClientInput(values);
      if (editingId) {
        await updateClient(editingId, { ...input, isActive: values.isActive });
        return `"${input.clientName}" updated successfully.`;
      }
      await createClient(input);
      return `"${input.clientName}" added successfully.`;
    });
  }, [editingId, runSave, setError, values]);

  const removeClient = useCallback(async () => {
    const clientName = values.clientName.trim();
    await runRemove(async (clientId) => {
      await deleteClient(clientId);
      return `"${clientName}" removed successfully.`;
    });
  }, [runRemove, values.clientName]);

  return {
    openAddDialog: useCallback(() => openAdd(), [openAdd]),
    openEditDialog: useCallback((client: Client) => openEdit(client.id, clientToFormValues(client)), [openEdit]),
    dialog: {
      open: form.isOpen,
      onOpenChange: form.handleOpenChange,
      isEditing: editingId !== null,
      isSaving: form.isSaving,
      values,
      onFieldChange,
      onActiveChange: (isActive: boolean) => setValues((current) => ({ ...current, isActive })),
      onSave: saveClient,
      onDelete: editingId ? removeClient : undefined,
    },
  };
}
