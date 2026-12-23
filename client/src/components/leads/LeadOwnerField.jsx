import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEAD_FIELD_SELECT_CLASS, LEAD_UNASSIGNED_VALUE } from "@/constants/crm/leadList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { cn } from "@/lib/utils";
import { updateLeadOwner } from "@/services/crm/leadsService";
import { showToast } from "@/utils/shared/showToast";

// The owner of a lead. Those who may reassign leads pick another one here, until the lead is converted
export function LeadOwnerField({ lead }) {
  const queryClient = useQueryClient();
  const { canCrm } = usePermissions();
  const { ownerOptions } = useCrmMembers();

  // Save the owner using the leads API
  const ownerMutation = useMutation({
    mutationFn: (ownerId) => updateLeadOwner(lead.id, ownerId),
    onSuccess: () => {
      showToast("success", "Owner updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
    },
    onError: (error) => showToast("error", error.message),
  });

  if (!canCrm("reassignLeads") || lead.converted_client_id) {
    return <p className="flex h-8 items-center truncate text-sm">{lead.owner?.member_name ?? "Unassigned"}</p>;
  }

  // Keep the owner in the list, also when they no longer sell
  const isListed = !lead.owner_id || ownerOptions.some((option) => option.value === lead.owner_id);
  const choices = isListed
    ? ownerOptions
    : [{ value: lead.owner_id, label: lead.owner?.member_name ?? "Owner" }, ...ownerOptions];

  return (
    <Select
      value={lead.owner_id ?? LEAD_UNASSIGNED_VALUE}
      disabled={ownerMutation.isPending}
      onValueChange={(ownerId) => {
        if (ownerId !== LEAD_UNASSIGNED_VALUE) ownerMutation.mutate(ownerId);
      }}
    >
      <SelectTrigger className={cn(LEAD_FIELD_SELECT_CLASS, "min-w-0")} aria-label="Owner">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {lead.owner_id ? null : <SelectItem value={LEAD_UNASSIGNED_VALUE}>Unassigned</SelectItem>}
        {choices.map((option) => (
          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
