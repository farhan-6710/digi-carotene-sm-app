import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { buildClientDetailPath } from "@/constants/routes/clientsRoutes";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { leadToConvertValues, toConvertLeadInput } from "@/utils/crm/leadConvertUtils";
import { AUTH_FORM_TYPES } from "@/constants/auth/auth";
import { sendInvite } from "@/services/auth/authService";
import { convertLeadToClient } from "@/services/crm/leadActionsService";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";
import { isSalesRole } from "@/utils/shared/salesRoleAccess";
import { showToast } from "@/utils/shared/showToast";

/** Form state and the convert-lead-to-client save. */
export function useLeadConvert({ lead, onOpenChange, onConverted }) {
  const navigate = useNavigate();
  const { teamRole } = useAuth();
  const [values, setValues] = useState(() => leadToConvertValues(lead));
  const [existingId, setExistingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const onFieldChange = (field, value) =>
    setValues((current) => ({ ...current, [field]: value }));

  const save = async () => {
    const email = values.email.trim();
    if (values.invite && !email) {
      showToast("error", "An email is required to invite the client.");
      return;
    }
    setIsSaving(true);
    try {
      const clientId = await convertLeadToClient(toConvertLeadInput(lead, values, existingId));
      if (values.invite && email) {
        await sendInvite({
          email,
          redirect_to: `${window.location.origin}${buildAuthUrl(AUTH_FORM_TYPES.login)}`,
        });
      }
      showToast("success", existingId ? "Linked to the existing client." : "Lead converted to a client.");
      onOpenChange(false);
      await onConverted?.();
      // Sales roles are bounced off Clients by TeamLayout — stay on the lead instead.
      if (isSalesRole(teamRole)) {
        navigate(buildLeadDetailPath(lead.id), { replace: true });
      } else {
        navigate(buildClientDetailPath(clientId));
      }
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      setIsSaving(false);
    }
  };

  return { values, onFieldChange, existingId, setExistingId, isSaving, save };
}
