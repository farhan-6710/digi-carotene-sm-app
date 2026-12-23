import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ClientFormContactFields } from "@/components/clients/ClientFormContactFields";
import { ClientFormContractFields } from "@/components/clients/ClientFormContractFields";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";
import { FormSheet } from "@/components/shared/FormSheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createClient, updateClient } from "@/services/clients/clientsService";
import { toClientData, toClientForm } from "@/utils/clients/clientFormUtils";
import { showToast } from "@/utils/shared/showToast";

// Adds or edits a client. client: null adds a new one
export function ClientFormSheet({ client, onClose }) {
  const queryClient = useQueryClient();
  const [savedForm] = useState(() => toClientForm(client));
  const [form, setForm] = useState(savedForm);
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the client, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationFn: () => (client ? updateClient(client.id, toClientData(form)) : createClient(toClientData(form))),
    onSuccess: (saved) => {
      showToast("success", `"${saved.client_name}" ${client ? "saved" : "added"}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <FormSheet
      title={client ? "Edit client" : "Add client"}
      description={client ? undefined : "Only the name is required. You can add the rest later."}
      hasUnsavedChanges={JSON.stringify(form) !== JSON.stringify(savedForm)}
      isSaving={isSaving}
      canSave={Boolean(form.clientName.trim())}
      saveLabel={client ? "Save client" : "Add client"}
      onSave={() => saveMutation.mutate()}
      onClose={onClose}
    >
      <ClientFormContactFields values={form} onFieldChange={changeField} disabled={isSaving} />
      <ClientFormContractFields values={form} onFieldChange={changeField} disabled={isSaving} />
      {client ? (
        <ActiveStatusSwitchField
          entityLabel="client"
          checked={form.isActive}
          onCheckedChange={(isActive) => changeField("isActive", isActive)}
          disabled={isSaving}
        />
      ) : null}
    </FormSheet>
  );
}
