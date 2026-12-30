import { useMemo } from "react";

import { useCrmConfig } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// Readable names for the values in the audit log
export function useAuditValueLookups() {
  const { stageLabel, picklistLabel } = useCrmConfig();
  const { members } = useCrmMembers();

  return useMemo(
    () => ({
      memberName: (id) => members.find((member) => member.id === id)?.member_name,
      stageLabel,
      sourceLabel: (key) => picklistLabel("source", key),
    }),
    [members, picklistLabel, stageLabel],
  );
}
