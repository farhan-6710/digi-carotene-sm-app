import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createPicklistItem } from "@/services/crm-settings/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// The field above a picklist that adds a new value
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
      className="mb-2 flex items-center gap-2 border-b pb-3"
      onSubmit={(event) => {
        event.preventDefault();
        addMutation.mutate();
      }}
    >
      <input
        value={label}
        onChange={(event) => setLabel(event.target.value)}
        placeholder="New value"
        aria-label="New value"
        disabled={addMutation.isPending}
        className={cn(formFieldClassName, "mt-0 min-w-0 flex-1")}
      />
      <Button type="submit" disabled={!label.trim() || addMutation.isPending}>
        {addMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Add
      </Button>
    </form>
  );
}
