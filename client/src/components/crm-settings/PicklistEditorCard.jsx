import { useState } from "react";

import { AddPicklistValueForm } from "@/components/crm-settings/AddPicklistValueForm";
import { SettingsCard } from "@/components/settings/SettingsCard";
import { PicklistItemRow } from "@/components/crm-settings/PicklistItemRow";
import { SortableList } from "@/components/shared/SortableList";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import {
  CRM_PICKLIST_DESCRIPTIONS,
  CRM_PICKLIST_TYPE_LABELS,
  PICKLIST_SEARCH_FROM,
  PICKLIST_SWITCH_OFF_TEXT,
} from "@/constants/crm-settings/crmSettings";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { useSaveOrder } from "@/hooks/shared/useSaveOrder";
import { updatePicklistOrder } from "@/services/crm-settings/crmSettingsService";
import { matchesTableSearch } from "@/utils/shared/tableSearch";

function getEmptyText(search, readOnly) {
  if (search) return "No value matches this search.";
  if (readOnly) return "No values yet.";
  return "No values yet. Add the first one.";
}

// The values of one picklist, such as the lead sources. A value is switched off, never deleted
export function PicklistEditorCard({ type, readOnly }) {
  const { picklists } = useCrmSettings();
  const [search, setSearch] = useState("");
  const items = picklists.filter((item) => item.type === type);
  const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
    items,
    saveIds: (ids) => updatePicklistOrder({ type, ids }),
    queryKey: QUERY_KEYS.CRM_SETTINGS,
  });
  const foundItems = sortedItems.filter((item) => matchesTableSearch(search, [item.label]));

  return (
    <SettingsCard
      title={CRM_PICKLIST_TYPE_LABELS[type]}
      description={`${CRM_PICKLIST_DESCRIPTIONS[type]} ${PICKLIST_SWITCH_OFF_TEXT}`}
      actions={
        items.length >= PICKLIST_SEARCH_FROM ? (
          <TableSearchInput value={search} onChange={setSearch} placeholder="Search values" />
        ) : null
      }
    >
      {readOnly ? null : <AddPicklistValueForm type={type} />}

      {foundItems.length === 0 ? (
        <p className="py-6 text-center text-muted-foreground">{getEmptyText(search, readOnly)}</p>
      ) : null}
      <SortableList
        items={foundItems}
        getLabel={(item) => item.label}
        // While searching, the neighbours in the whole list are not on the screen
        canSort={!readOnly && !search}
        disabled={isSavingOrder}
        onSort={saveOrder}
        renderRow={(item) => <PicklistItemRow item={item} readOnly={readOnly} />}
      />
    </SettingsCard>
  );
}
