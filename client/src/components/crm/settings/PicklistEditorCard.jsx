import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AddPicklistValueForm } from "@/components/crm/settings/AddPicklistValueForm";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PicklistItemRow } from "@/components/crm/settings/PicklistItemRow";
import { CRM_PICKLIST_DESCRIPTIONS, CRM_PICKLIST_TYPE_LABELS } from "@/constants/crm/crmSettings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updatePicklistOrder } from "@/services/crm/crmSettingsService";
import { moveItem } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The values of one picklist, such as the lead sources. A value is switched off, never deleted
export function PicklistEditorCard({ type, readOnly }) {
  const queryClient = useQueryClient();
  const { picklists } = useCrmConfig();
  const items = picklists.filter((item) => item.type === type);

  // Save the new order using the picklists API
  const orderMutation = useMutation({
    mutationFn: (newItems) => updatePicklistOrder({ type, ids: newItems.map((item) => item.id) }),
    onSuccess: () => {
      showToast("success", "Order saved.");
      // Wait for the new order, so the next move starts from it
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <CrmSettingsCard title={CRM_PICKLIST_TYPE_LABELS[type]} description={CRM_PICKLIST_DESCRIPTIONS[type]}>
      {items.length === 0 ? (
        <p className="py-2 text-sm text-muted-foreground">
          No values yet.{readOnly ? "" : " Add the first one below."}
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item, index) => (
            <PicklistItemRow
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              isMoving={orderMutation.isPending}
              readOnly={readOnly}
              onMove={(direction) => orderMutation.mutate(moveItem(items, index, direction))}
            />
          ))}
        </ul>
      )}

      {readOnly ? null : <AddPicklistValueForm type={type} />}
    </CrmSettingsCard>
  );
}
