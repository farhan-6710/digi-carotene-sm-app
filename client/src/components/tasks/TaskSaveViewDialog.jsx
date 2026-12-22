import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export function TaskSaveViewDialog({ open, isSaving, onOpenChange, onSave }) {
  const [name, setName] = useState("");
  const [shared, setShared] = useState(false);

  const save = async () => {
    if (await onSave(name, shared)) {
      setName("");
      setShared(false);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSaving && onOpenChange(next)}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Save view</DialogTitle>
          <DialogDescription>Saves the current filters, sort, grouping and List or Board.</DialogDescription>
        </DialogHeader>
        <label className="block text-xs font-semibold text-muted-foreground">
          View name
          <Input className="mt-2" value={name} maxLength={60} autoFocus placeholder="Design reviews this week" onChange={(event) => setName(event.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Switch checked={shared} onCheckedChange={setShared} />
          Share with the team
        </label>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={isSaving || !name.trim()} onClick={() => void save()}>
            Save view
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
