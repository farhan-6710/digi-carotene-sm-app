import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { OrganisationLogo } from "@/components/organisation/OrganisationLogo";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { UploadButton } from "@/components/shared/UploadButton";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { deleteOrganisationLogo, updateOrganisationLogo } from "@/services/organisation/organisationService";
import { showToast } from "@/utils/shared/showToast";

// The logo of the organisation as it looks on shared pages, with buttons to upload, replace and remove it
export function OrganisationLogoCard({ organisation }) {
  const queryClient = useQueryClient();
  const [isRemoveOpen, setIsRemoveOpen] = useState(false);

  // The client report takes the logo from the profile
  function showSavedLogo({ logo_url }) {
    queryClient.setQueryData(QUERY_KEYS.ORGANISATION, (saved) => ({ ...saved, logo_url }));
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE });
  }

  // Upload the logo using the organisation API. The server checks what kind of picture it is and how large
  const uploadMutation = useMutation({
    mutationFn: ([file]) => updateOrganisationLogo(file),
    onSuccess: (saved) => {
      showToast("success", "Logo saved.");
      showSavedLogo(saved);
    },
    onError: (error) => showToast("error", error.message),
  });

  const removeMutation = useMutation({
    mutationFn: deleteOrganisationLogo,
    onSuccess: (saved) => {
      showToast("success", "Logo removed.");
      showSavedLogo(saved);
      setIsRemoveOpen(false);
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <SettingsCard title="Logo" description="Shared pages and client reports show it. PNG, JPG or WebP, at most 1 MB.">
      <div className="flex flex-wrap items-center justify-between gap-3 py-1">
        <OrganisationLogo organisation={organisation} />
        <div className="flex flex-wrap gap-2">
          {organisation.logo_url ? (
            <Button type="button" variant="outline" disabled={uploadMutation.isPending} onClick={() => setIsRemoveOpen(true)}>
              Remove
            </Button>
          ) : null}
          <UploadButton
            label={organisation.logo_url ? "Replace" : "Upload"}
            accept="image/png,image/jpeg,image/webp"
            isUploading={uploadMutation.isPending}
            onPick={uploadMutation.mutate}
          />
        </div>
      </div>
      <ConfirmDialog
        open={isRemoveOpen}
        onOpenChange={setIsRemoveOpen}
        title="Remove the logo?"
        description="Shared pages then show the first letter of the name, and client reports only the name."
        confirmLabel="Remove logo"
        confirmVariant="destructive"
        loading={removeMutation.isPending}
        onConfirm={() => removeMutation.mutate()}
      />
    </SettingsCard>
  );
}
