import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ClientFormAccountFields } from "@/components/clients/ClientFormAccountFields";
import { ClientFormBasicFields } from "@/components/clients/ClientFormBasicFields";
import { ActiveStatusSwitchField } from "@/components/shared/ActiveStatusSwitchField";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SAVE_FORM } from "@/constants/shared/mutationKeys";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createClient, updateClient } from "@/services/clients/clientsService";
import { toClientData, toClientForm } from "@/utils/clients/clientFormUtils";
import { showToast } from "@/utils/shared/showToast";

// The fields and buttons inside ClientFormDialog. client: null adds a new one
export function ClientForm({ client, onClose, onDelete }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => toClientForm(client));
  const changeField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  // Update the client, or add a new one. The server checks the values, and its message shows in the toast
  const saveMutation = useMutation({
    mutationKey: SAVE_FORM,
    mutationFn: () => {
      const data = toClientData(form);
      return client ? updateClient(client.id, data) : createClient(data);
    },
    onSuccess: (saved) => {
      showToast("success", `"${saved.client_name}" ${client ? "updated" : "added"} successfully.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <>
      <DialogHeader className="shrink-0">
        <DialogTitle>{client ? "Edit Client" : "Add Client"}</DialogTitle>
        <DialogDescription>
          Register a client company. Portal user email links portal access when it
          matches an existing signup. Social accounts and posts are managed per project.
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
        <ClientFormBasicFields values={form} onFieldChange={changeField} disabled={isSaving} />
        <ClientFormAccountFields values={form} onFieldChange={changeField} disabled={isSaving} />
        {client ? (
          <ActiveStatusSwitchField
            entityLabel="client"
            checked={form.isActive}
            onCheckedChange={(isActive) => changeField("isActive", isActive)}
            disabled={isSaving}
          />
        ) : null}
      </div>

      <DialogFooter className="shrink-0 border-t border-border/60 pt-4">
        {client ? (
          <Button variant="destructive-outline" onClick={onDelete} className="mr-auto" disabled={isSaving}>
            Remove Client
          </Button>
        ) : null}
        <DialogClose asChild>
          <Button variant="outline" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button onClick={() => saveMutation.mutate()} disabled={!form.clientName.trim() || isSaving}>
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaving ? "Saving..." : client ? "Save Changes" : "Add Client"}
        </Button>
      </DialogFooter>
    </>
  );
}
