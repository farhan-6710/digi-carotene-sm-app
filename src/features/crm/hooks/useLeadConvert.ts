import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { buildClientDetailPath } from "@/features/clients-management/constants/routes";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { LeadConvertDialogProps } from "@/features/crm/types/dialogComponents";
import type { LeadConvertFieldChange, LeadConvertFormValues } from "@/features/crm/types/leadFlowTypes";
import { leadToConvertValues, toConvertLeadInput } from "@/features/crm/utils/leadConvertUtils";
import { sendPortalInvite } from "@/services/auth/authPasswordService";
import { convertLeadToClient, updateClientContractDates } from "@/services/crm/leadActionsService";
import { isSalesRole } from "@/shared/utils/salesRoleAccess";
import { showToast } from "@/shared/utils/showToast";

/** Form state and the convert-lead-to-client save. */
export function useLeadConvert({ lead, onOpenChange, onConverted }: Omit<LeadConvertDialogProps, "open">) {
  const navigate = useNavigate();
  const { teamRole } = useAuth();
  const [values, setValues] = useState<LeadConvertFormValues>(() => leadToConvertValues(lead));
  const [existingId, setExistingId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const onFieldChange: LeadConvertFieldChange = (field, value) =>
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
      await updateClientContractDates(clientId, null, null);
      if (values.invite && email) await sendPortalInvite(values.email);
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
