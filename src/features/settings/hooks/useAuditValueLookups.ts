import { useMemo } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadStage } from "@/features/crm/types/types";
import { useLeadOwnerOptions } from "@/features/settings/hooks/useLeadOwnerOptions";
import type { AuditValueLookups } from "@/features/settings/types/types";

/** Readable names for stored audit values + every team member as a filter option. */
export function useAuditValueLookups() {
  const { stageLabel, picklistLabel } = useCrmConfig();
  const { members, memberName } = useLeadOwnerOptions();

  const lookups = useMemo<AuditValueLookups>(
    () => ({
      memberName,
      stageLabel: (key) => stageLabel(key as LeadStage),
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
