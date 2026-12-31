import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { SettingsCard } from "@/components/settings/SettingsCard";
import { SaveSettingsButtons } from "@/components/settings/SaveSettingsButtons";
import { AskBeforeLeaving } from "@/components/shared/AskBeforeLeaving";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateOrganisation } from "@/services/organisation/organisationService";
import { showToast } from "@/utils/shared/showToast";

const FIELDS = [
  { name: "organisation_name", label: "Organisation name *", placeholder: "e.g. Bright Media", isWide: true },
  { name: "email", label: "Email", type: "email", placeholder: "e.g. hello@agency.com" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "e.g. +91 98765 43210" },
  { name: "whatsapp", label: "WhatsApp", type: "tel", placeholder: "e.g. +91 98765 43210" },
  { name: "working_hours", label: "Working hours", placeholder: "e.g. Mon–Sat, 10 am–7 pm" },
  { name: "address", label: "Address", placeholder: "Street, area, city and PIN code", isWide: true },
];

// What stands in the form. An empty detail is null on the server
const toForm = (organisation) => Object.fromEntries(FIELDS.map(({ name }) => [name, organisation[name] ?? ""]));

// The name and contact details of the organisation. Clients see them in their portal
export function OrganisationForm({ organisation }) {
  const queryClient = useQueryClient();
  const [changes, setChanges] = useState({}); // only the changed fields, as they were typed
  const savedForm = toForm(organisation);
  const form = { ...savedForm, ...changes };
  const hasUnsavedChanges = JSON.stringify(form) !== JSON.stringify(savedForm);

  // Save the details using the organisation API. The server trims and checks them
  const saveMutation = useMutation({
    mutationFn: () => updateOrganisation(form),
    onSuccess: (saved) => {
      showToast("success", "Organisation saved.");
      queryClient.setQueryData(QUERY_KEYS.ORGANISATION, saved);
      // The name in the sidebar comes with the profile
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.PROFILE });
      setChanges({});
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <SettingsCard
      title="Organisation"
      description="Your clients see these details in their portal."
      actions={
        <SaveSettingsButtons
          hasUnsavedChanges={hasUnsavedChanges}
          isSaving={saveMutation.isPending}
          onSave={() => saveMutation.mutate()}
          onUndo={() => setChanges({})}
        />
      }
    >
      <div className="grid gap-4 py-1 sm:grid-cols-2">
        {FIELDS.map(({ name, label, isWide, ...inputProps }) => (
          <label key={name} className={`${FIELD_LABEL_CLASS} space-y-2 ${isWide ? "sm:col-span-2" : ""}`}>
            <span>{label}</span>
            <Input
              {...inputProps}
              value={form[name]}
              onChange={(event) => setChanges({ ...changes, [name]: event.target.value })}
              disabled={saveMutation.isPending}
            />
          </label>
        ))}
      </div>
      <AskBeforeLeaving hasUnsavedChanges={hasUnsavedChanges && !saveMutation.isPending} />
    </SettingsCard>
  );
}
