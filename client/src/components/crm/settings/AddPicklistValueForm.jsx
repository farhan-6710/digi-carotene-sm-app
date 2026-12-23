import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createPicklistItem } from "@/services/crm/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// The field under a picklist that adds a new value
export function AddPicklistValueForm({ type }) {
  const queryClient = useQueryClient();
  const [label, setLabel] = useState("");

  // Add the value using the picklists API
  const addMutation = useMutation({
    mutationFn: () => createPicklistItem({ type, label }),
    onSuccess: () => {
      showToast("success", `"${label.trim()}" added.`);
      setLabel("");
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <form
      className="mt-3 flex flex-wrap items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        addMutation.mutate();
      }}
    >
      <label className="min-w-48 flex-1 text-xs font-semibold text-muted-foreground">
        New value
        <input
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="Label"
          disabled={addMutation.isPending}
          className={formFieldClassName}
        />
      </label>
      <Button type="submit" disabled={!label.trim() || addMutation.isPending}>
        {addMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Add
      </Button>
    </form>
  );
}
