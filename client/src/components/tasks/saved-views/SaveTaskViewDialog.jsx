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
import { Switch } from "@/components/ui/switch";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { createTaskSavedView } from "@/services/tasks/taskSavedViewsService";
import { showToast } from "@/utils/shared/showToast";

// Saves how the list looks now under a name. query: the filters, as they are in the address
export function SaveTaskViewDialog({ query, open, onOpenChange }) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);

  // Save the view using the task saved views API
  const saveMutation = useMutation({
    mutationFn: () => createTaskSavedView({ name, query, shared }),
    onSuccess: () => {
      showToast("success", `View "${name.trim()}" saved.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASK_SAVED_VIEWS });
      setName("");
      setShared(false);
      onOpenChange(false);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = saveMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isSaving && onOpenChange(isOpen)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Save this view</DialogTitle>
          <DialogDescription>Save your filters, order, groups and layout to use them again. Your search and dates are not included.</DialogDescription>
        </DialogHeader>
        <label className={FIELD_LABEL_CLASS}>
          View name
          <Input
            className="mt-2"
            value={name}
            maxLength={60}
            autoFocus
            placeholder="Design reviews this week"
            onChange={(event) => setName(event.target.value)}
            disabled={isSaving}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={shared} onCheckedChange={setShared} disabled={isSaving} />
          Share with the team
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
