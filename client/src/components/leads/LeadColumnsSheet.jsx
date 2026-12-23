import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { LEAD_COLUMN_CHOICES, LEAD_COLUMN_IDS, LEAD_COLUMN_LABELS } from "@/constants/crm/leadColumns";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateCrmPreferences } from "@/services/crm/crmPreferencesService";
import { showToast } from "@/utils/shared/showToast";

const SAVE_COLUMNS = ["save-lead-columns"];

// The columns of the list, on a phone the lines of each card. The name always shows
export function LeadColumnsSheet({ columns, onClose }) {
  const queryClient = useQueryClient();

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

  function toggleColumn(column) {
    const isShown = columns.includes(column);
    saveMutation.mutate(LEAD_COLUMN_IDS.filter((id) => (id === column ? !isShown : columns.includes(id))));
  }

  return (
    <Sheet open onOpenChange={onClose}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Choose columns</SheetTitle>
          <SheetDescription>What your list shows about each lead, besides the name. Saved at once.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {LEAD_COLUMN_CHOICES.map((column) => (
            <label key={column} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 hover:bg-muted">
              <Checkbox checked={columns.includes(column)} onCheckedChange={() => toggleColumn(column)} />
              {LEAD_COLUMN_LABELS[column]}
            </label>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
