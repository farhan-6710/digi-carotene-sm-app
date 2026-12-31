import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createLeadSavedView } from "@/services/leads/leadSavedViewsService";
import { showToast } from "@/utils/shared/showToast";

// Saves the filters of the list under a name. query: the filters, as they are in the address
export function SaveLeadViewDialog({ query, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");

  // Save the view using the saved views API
  const saveMutation = useMutation({
    mutationFn: () => createLeadSavedView({ name, query }),
    onSuccess: () => {
      showToast("success", `View "${name.trim()}" saved.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEAD_SAVED_VIEWS });
      setName("");
      onOpenChange(false);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Save view</DialogTitle>
          <DialogDescription>Save your filters and order to use them again.</DialogDescription>
        </DialogHeader>
        <label className={FIELD_LABEL_CLASS}>
          View name
          <Input className="mt-2" value={name} onChange={(event) => setName(event.target.value)} placeholder="Hot Meta leads" disabled={isSaving} autoFocus />
        </label>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !name.trim()} onClick={() => saveMutation.mutate()}>
            {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Save view
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
