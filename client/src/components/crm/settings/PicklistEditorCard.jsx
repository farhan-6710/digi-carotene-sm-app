import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AddPicklistValueForm } from "@/components/crm/settings/AddPicklistValueForm";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PicklistItemRow } from "@/components/crm/settings/PicklistItemRow";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { TablePagination } from "@/components/shared/TablePagination";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import {
  CRM_PICKLIST_DESCRIPTIONS,
  CRM_PICKLIST_TYPE_LABELS,
  PICKLIST_SEARCH_FROM,
  PICKLIST_SWITCH_OFF_TEXT,
} from "@/constants/crm/crmSettings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useTablePagination } from "@/hooks/shared/useTablePagination";
import { updatePicklistOrder } from "@/services/crm/crmSettingsService";
import { moveItem } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

// The values of one picklist, such as the lead sources. A value is switched off, never deleted
export function PicklistEditorCard({ type, readOnly }) {
  const queryClient = useQueryClient();
  const { picklists } = useCrmConfig();
  const [search, setSearch] = useState("");
  const items = picklists.filter((item) => item.type === type);
  const foundItems = items.filter((item) => matchesTableSearch(search, [item.label]));
  const { page, pageCount, setPage, start, end } = useTablePagination({ total: foundItems.length, resetKey: search });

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

  const emptyText = search ? "No value matches this search." : `No values yet.${readOnly ? "" : " Add the first one."}`;

  return (
    <CrmSettingsCard
      title={CRM_PICKLIST_TYPE_LABELS[type]}
      description={`${CRM_PICKLIST_DESCRIPTIONS[type]} ${PICKLIST_SWITCH_OFF_TEXT}`}
      actions={
        items.length >= PICKLIST_SEARCH_FROM ? (
          <TableSearchInput value={search} onChange={setSearch} placeholder="Search values" />
        ) : null
      }
    >
      {readOnly ? null : <AddPicklistValueForm type={type} />}

      {foundItems.length === 0 ? <p className="py-6 text-center text-muted-foreground">{emptyText}</p> : null}
      <TabFadeIn as="ul" tab={page} className="divide-y">
        {foundItems.slice(start, end).map((item) => {
          const index = items.indexOf(item);
          return (
            <PicklistItemRow
              key={item.id}
              item={item}
              isFirst={index === 0}
              isLast={index === items.length - 1}
              isMoving={orderMutation.isPending}
              readOnly={readOnly}
              // While searching, the neighbours in the whole list are not on the screen
              onMove={search ? null : (direction) => orderMutation.mutate(moveItem(items, index, direction))}
            />
          );
        })}
      </TabFadeIn>
      {pageCount > 1 ? (
        <div className="border-t pt-3">
          <TablePagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </div>
      ) : null}
    </CrmSettingsCard>
  );
}
