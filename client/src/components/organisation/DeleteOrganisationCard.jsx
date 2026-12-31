import { useState } from "react";
import { useMutation } from "@tanstack/react-query";

import { SettingsCard } from "@/components/settings/SettingsCard";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/auth/useAuth";
import { forgetAccountData } from "@/lib/queryClient";
import { deleteOrganisation } from "@/services/organisation/organisationService";
import { showToast } from "@/utils/shared/showToast";

// Deletes the own organisation. An admin has to type its exact name first
export function DeleteOrganisationCard({ organisation }) {
  const { refreshProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const name = organisation.organisation_name;

  // Delete the organisation using the organisation API. The profile loads again and PortalRoute opens "Access pending"
  const deleteMutation = useMutation({
    mutationFn: () => deleteOrganisation(typedName),
    onSuccess: () => {
      showToast("success", "Organisation deleted.");
      forgetAccountData();
      void refreshProfile();
    },
    onError: (error) => showToast("error", error.message),
  });

  const openDialog = () => {
    setTypedName("");
    setIsOpen(true);
  };

  return (
    <SettingsCard
      title="Delete organisation"
      description="Deletes all data for everyone. This cannot be undone."
      actions={
        <Button type="button" variant="destructive-outline" onClick={openDialog}>
          Delete organisation
        </Button>
      }
    >
      <p className="text-pretty text-muted-foreground">
        Your team and clients keep their login, but lose access at once. Then they can create or join another organisation.
      </p>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        title="Delete this organisation?"
        description="You lose the team, clients, projects, tasks, files, posts, plans, shoots, leads, results, history, settings and keys. Share links stop working. Nobody can bring any of it back."
        confirmLabel="Delete for ever"
        confirmVariant="destructive"
        canConfirm={typedName === name}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      >
        <label className="block space-y-2">
          <span className="block wrap-anywhere">
            Type <strong className="whitespace-pre-wrap">{name}</strong> to confirm
          </span>
          <Input
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            disabled={deleteMutation.isPending}
          />
        </label>
      </ConfirmDialog>
    </SettingsCard>
  );
}
