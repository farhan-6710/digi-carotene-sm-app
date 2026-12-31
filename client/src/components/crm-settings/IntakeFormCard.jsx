import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link2, RefreshCw } from "lucide-react";

import { NewFormLinkDialog } from "@/components/crm-settings/NewFormLinkDialog";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { SettingSwitch } from "@/components/settings/SettingSwitch";
import { Button } from "@/components/ui/button";
import { buildIntakeFormPath } from "@/constants/routes/shareRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { updateCrmSettings } from "@/services/crm-settings/crmSettingsService";
import { copyTextToClipboard } from "@/utils/shared/copyTextToClipboard";
import { getSiteOrigin } from "@/utils/shared/platform";
import { showToast } from "@/utils/shared/showToast";

// The public form of the organisation: on or off, and its link
export function IntakeFormCard({ readOnly }) {
  const queryClient = useQueryClient();
  const { settings } = useCrmSettings();
  const [isAskingNewLink, setIsAskingNewLink] = useState(false);
  const link = `${getSiteOrigin()}${buildIntakeFormPath(settings.form_token)}`;

  // Switch the form on or off using the CRM settings API
  const switchMutation = useMutation({
    mutationFn: (isOn) => updateCrmSettings({ is_form_on: isOn }),
    onSuccess: (savedSettings) => {
      showToast("success", savedSettings.is_form_on ? "The form is on." : "The form is off.");
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings: savedSettings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
    },
    onError: (error) => showToast("error", error.message),
  });

  async function copyLink() {
    try {
      await copyTextToClipboard(link);
      showToast("success", "Link copied.");
    } catch (error) {
      showToast("error", error.message);
    }
  }

  return (
    <SettingsCard title="Intake form" description="A public page where people leave their contact details and a message.">
      <SettingSwitch
        label="Form is on"
        description="Everyone with the link can send the form. Each one becomes a lead, and the assignment rules pick its owner."
        checked={settings.is_form_on}
        disabled={readOnly || switchMutation.isPending}
        onCheckedChange={(isOn) => switchMutation.mutate(isOn)}
      />
      {settings.is_form_on && !readOnly ? (
        <div className="space-y-3 border-t py-3">
          <a href={link} target="_blank" rel="noreferrer" className="block wrap-anywhere text-primary hover:underline">
            {link}
          </a>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={copyLink}>
              <Link2 aria-hidden="true" />
              Copy link
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsAskingNewLink(true)}>
              <RefreshCw aria-hidden="true" />
              Make a new link
            </Button>
          </div>
        </div>
      ) : null}
      <NewFormLinkDialog open={isAskingNewLink} onClose={() => setIsAskingNewLink(false)} />
    </SettingsCard>
  );
}
