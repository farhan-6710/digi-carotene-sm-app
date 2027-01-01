import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { DeleteConfirmationModal } from "@/components/shared/DeleteConfirmationModal";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateOrganisationKeys } from "@/services/organisation/organisationService";
import { showToast } from "@/utils/shared/showToast";

// One key: "Saved" or "Not set", a field for a new one, and Remove. The saved key never comes back, so the field starts
// empty. name: "meta_key", "google_ads_key" or "gemini_key". removeText: what stops working without the key. note: a line
// under the name, if it needs one
export function OrganisationKeyRow({ name, label, placeholder, isSaved, removeText, note }) {
  const queryClient = useQueryClient();
  const [newKey, setNewKey] = useState("");
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  // Save or remove the key using the organisation API. null removes it
  const saveMutation = useMutation({
    mutationFn: (key) => updateOrganisationKeys({ [name]: key }),
    onSuccess: (savedKeys, key) => {
      showToast("success", key ? `${label} saved.` : `${label} removed.`);
      queryClient.setQueryData(QUERY_KEYS.ORGANISATION_KEYS, savedKeys);
      setNewKey("");
      setIsRemoveOpen(false);
    },
    onError: (error) => showToast("error", error.message),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    saveMutation.mutate(newKey);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 py-4 first:pt-1 last:pb-1">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={name} className="text-xs font-semibold text-muted-foreground">
          {label}
        </label>
        <StatusLabel label={isSaved ? "Saved" : "Not set"} isOn={isSaved} />
      </div>
      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {/* new-password keeps the browser from filling in the password of the login */}
        <Input
          id={name}
          type="password"
          autoComplete="new-password"
          placeholder={isSaved ? "Paste a new key to replace it" : placeholder}
          value={newKey}
          onChange={(event) => setNewKey(event.target.value)}
          disabled={saveMutation.isPending}
          className="sm:w-auto sm:flex-1"
        />
        {isSaved ? (
          <Button type="button" variant="outline" disabled={saveMutation.isPending} onClick={() => setIsRemoveOpen(true)}>
            Remove
          </Button>
        ) : null}
        <Button type="submit" disabled={!newKey.trim() || saveMutation.isPending}>
          {saveMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
          {isSaved ? "Replace" : "Save"}
        </Button>
      </div>
      <DeleteConfirmationModal
        open={isRemoveOpen}
        onOpenChange={setIsRemoveOpen}
        title={`Remove ${label}?`}
        description={removeText}
        confirmLabel="Remove key"
        loading={saveMutation.isPending}
        onConfirm={() => saveMutation.mutate(null)}
      />
    </form>
  );
}
