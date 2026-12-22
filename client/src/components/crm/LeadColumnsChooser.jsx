import { useMutation, useQueryClient } from "@tanstack/react-query";

import { FilterMenu } from "@/components/shared/FilterMenu";
import { LEAD_COLUMN_CHOOSER_OPTIONS, LEAD_COLUMN_IDS } from "@/constants/crm/leadColumns";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { updateCrmPreferences } from "@/services/crm/crmPreferencesService";
import { showToast } from "@/utils/shared/showToast";

const SAVE_COLUMNS = ["save-lead-columns"];

// Picks the columns of the list. The name always shows. Desktop only, because phones show cards
export function LeadColumnsChooser({ columns, disabled }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();

  // Save the columns using the CRM preferences API. The list shows them at once, and goes back when saving fails.
  // scope: quick choices are saved one after the other, so the last one stays
  const saveMutation = useMutation({
    mutationKey: SAVE_COLUMNS,
    scope: { id: "lead-columns" },
    mutationFn: (lead_columns) => updateCrmPreferences({ lead_columns }),
    onMutate: (lead_columns) => {
      const before = queryClient.getQueryData(QUERY_KEYS.CRM_PREFERENCES);
      queryClient.setQueryData(QUERY_KEYS.CRM_PREFERENCES, (current) => ({ ...current, lead_columns }));
      return before;
    },
    onError: (error, _columns, before) => {
      showToast("error", error.message);
      queryClient.setQueryData(QUERY_KEYS.CRM_PREFERENCES, (current) => ({
        ...current,
        lead_columns: before?.lead_columns ?? [],
      }));
    },
    onSettled: () => {
      // Another choice still waits to be saved, so keep showing that one
      if (queryClient.isMutating({ mutationKey: SAVE_COLUMNS }) > 1) return;
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_PREFERENCES });
    },
  });

  function changeColumns(chosen) {
    if (!teamMemberId) return;
    saveMutation.mutate(LEAD_COLUMN_IDS.filter((id) => id === "name" || chosen.includes(id)));
  }

  return (
    <div className="hidden md:block">
      <FilterMenu
        label="Columns"
        options={LEAD_COLUMN_CHOOSER_OPTIONS}
        value={columns.filter((id) => id !== "name")}
        onChange={changeColumns}
        disabled={disabled}
      />
    </div>
  );
}
