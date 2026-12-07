import { useCallback, useState } from "react";

import type { LeadDuplicate } from "@/features/crm/types/leadActionTypes";
import type { LeadFormValues } from "@/features/crm/types/leadFlowTypes";
import { isValidEmail, toE164 } from "@/features/crm/utils/leadPhoneUtils";
import { joinPhone } from "@/features/crm/utils/phoneCountryUtils";
import { findLeadDuplicates } from "@/services/crm/leadActionsService";

/** Checks phone/email against leads and clients when a contact field loses focus (E5-S6). */
export function useLeadDuplicateCheck() {
  const [duplicates, setDuplicates] = useState<LeadDuplicate[]>([]);

  const checkDuplicates = useCallback(
    async (values: LeadFormValues, excludeLeadId: string | null) => {
      const phoneE164 = toE164(joinPhone(values.phoneCountry, values.phone), values.phoneCountry);
      const email = isValidEmail(values.email) ? values.email.trim() : null;
      if (!phoneE164 && !email) {
        setDuplicates([]);
        return;
      }
      try {
        setDuplicates(await findLeadDuplicates(phoneE164, email, excludeLeadId));
      } catch {
        // The warning is a hint only; saving still works without it.
        setDuplicates([]);
      }
    },
    [],
  );

  const clearDuplicates = useCallback(() => setDuplicates([]), []);

  return { duplicates, checkDuplicates, clearDuplicates };
}
