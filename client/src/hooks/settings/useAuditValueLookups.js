import { useMemo } from "react";

import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useCrmMembers } from "@/hooks/leads/useCrmMembers";

// Readable names for the values in the audit log
export function useAuditValueLookups() {
  const { stageLabel, picklistLabel } = useCrmSettings();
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
