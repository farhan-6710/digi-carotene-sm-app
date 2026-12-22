import { useMemo } from "react";

import { useCrmConfig } from "@/providers/crmConfigContext";
import { useLeadOwnerOptions } from "@/hooks/crm/useLeadOwnerOptions";

/** Readable names for stored audit values + every team member as a filter option. */
export function useAuditValueLookups() {
  const { stageLabel, picklistLabel } = useCrmConfig();
  const { members, memberName } = useLeadOwnerOptions();

  const lookups = useMemo(
    () => ({
      memberName,
      stageLabel: (key) => stageLabel(key),
      sourceLabel: (key) => picklistLabel("source", key),
    }),
    [memberName, picklistLabel, stageLabel],
  );

  const memberOptions = useMemo(
    () => members.map((member) => ({ value: member.id, label: member.member_name })),
    [members],
  );

  return { lookups, memberOptions };
}
