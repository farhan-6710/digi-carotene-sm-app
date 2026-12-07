import { useEffect, useState } from "react";

import type { ClientMatch } from "@/features/crm/types/leadFlowTypes";
import type { Lead } from "@/features/crm/types/types";
import { findClientsByName, findLeadDuplicates } from "@/services/crm/leadActionsService";

/** Existing clients that look like this lead (same contact first, then similar name). */
export function useClientMatches(open: boolean, lead: Lead): ClientMatch[] {
  const [matches, setMatches] = useState<ClientMatch[]>([]);

  useEffect(() => {
    if (!open) return;
    void (async () => {
      const [byContact, byName] = await Promise.all([
        findLeadDuplicates(lead.phone_e164, lead.email, lead.id),
        findClientsByName(lead.company || lead.name),
      ]);
      const fromDupes = byContact
        .filter((row) => row.kind === "client")
        .map((row) => ({ id: row.id, client_name: row.name }));
      const seen = new Set(fromDupes.map((row) => row.id));
      setMatches([...fromDupes, ...byName.filter((row) => !seen.has(row.id))]);
    })();
  }, [open, lead]);

  return matches;
}
