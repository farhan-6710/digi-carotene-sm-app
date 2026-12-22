import { useEffect, useState } from "react";

import { findClientsByName } from "@/services/crm/leadConvertService";
import { findLeadDuplicates } from "@/services/crm/leadsService";

/** Existing clients that look like this lead (same contact first, then similar name). */
export function useClientMatches(open, lead) {
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    if (!open) return;
    void (async () => {
      const [byContact, byName] = await Promise.all([
        findLeadDuplicates({ phone: lead.phone_e164, email: lead.email, exclude_lead_id: lead.id }),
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
