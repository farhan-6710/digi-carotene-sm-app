import { useState } from "react";

import { useLeadMergeSearch } from "@/features/crm/hooks/useLeadMergeSearch";
import type { LeadMergeDialogProps } from "@/features/crm/types/dialogComponents";
import type { Lead } from "@/features/crm/types/types";
import { buildMergeFields } from "@/features/crm/utils/leadMergeUtils";
import { mergeLeads } from "@/services/crm/leadActionsService";
import { showToast } from "@/shared/utils/showToast";

/** Search for the other lead, pick winning values and merge. */
export function useLeadMerge({ lead, open, onOpenChange, onMerged }: LeadMergeDialogProps) {
  const search = useLeadMergeSearch(open, lead.id);
  const [other, setOther] = useState<Lead | null>(null);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    if (!other) return;
    setIsSaving(true);
    try {
      await mergeLeads(lead.id, other.id, buildMergeFields(lead, other, picked));
      showToast("success", `Merged ${other.name} into ${lead.name}.`);
      setOther(null);
      onOpenChange(false);
      await onMerged();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Merge failed.");
    } finally {
      setIsSaving(false);
    }
  };

  return {
    search,
    other,
    setOther,
    picked,
    pick: (field: string, value: string) => setPicked((current) => ({ ...current, [field]: value })),
    isSaving,
    save,
  };
}
