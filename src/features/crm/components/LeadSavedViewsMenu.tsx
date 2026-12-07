import { Bookmark, Trash2 } from "lucide-react";
import { useState } from "react";

import { LEAD_SYSTEM_VIEWS } from "@/features/crm/constants/leadViews";
import type { LeadSavedViewsMenuProps } from "@/features/crm/types/listComponents";
import type { CrmSavedView } from "@/features/crm/types/settingsTypes";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { Button } from "@/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { Input } from "@/shared/ui/input";

export function LeadSavedViewsMenu({ views, isSaving, onApply, onSave, onDelete }: LeadSavedViewsMenuProps) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const [toDelete, setToDelete] = useState<CrmSavedView | null>(null);

  const save = async () => {
    if (await onSave(name)) {
      setNaming(false);
      setName("");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="outline" size="sm" className="h-9 rounded-full">
            <Bookmark className="size-4" aria-hidden="true" />
            Views
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>System views</DropdownMenuLabel>
          {LEAD_SYSTEM_VIEWS.map((view) => (
            <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)}>
              {view.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>My views</DropdownMenuLabel>
          {views.length === 0 ? (
            <p className="px-2 py-1.5 text-xs text-muted-foreground">No saved views yet.</p>
          ) : (
            views.map((view) => (
              <DropdownMenuItem key={view.id} onSelect={() => onApply(view.query)} className="justify-between">
                <span className="truncate">{view.name}</span>
                <button
                  type="button"
                  aria-label={`Delete view ${view.name}`}
                  className="rounded p-1 text-muted-foreground hover:text-destructive"
                  onClick={(event) => {
                    event.stopPropagation();
                    event.preventDefault();
                    setToDelete(view);
                  }}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </DropdownMenuItem>
            ))
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setNaming(true)}>Save current view…</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={naming} onOpenChange={(open) => !isSaving && setNaming(open)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Save view</DialogTitle>
            <DialogDescription>Saves the current filters and sort so you can reapply them later.</DialogDescription>
          </DialogHeader>
          <label className="block text-xs font-semibold text-muted-foreground">
            View name
            <Input className="mt-2" value={name} onChange={(event) => setName(event.target.value)} placeholder="Hot Meta leads" autoFocus />
          </label>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" disabled={isSaving} onClick={() => setNaming(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={isSaving || !name.trim()} onClick={() => void save()}>
              Save view
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        title="Delete saved view?"
        description={`"${toDelete?.name ?? ""}" will be removed from your views.`}
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          if (toDelete && (await onDelete(toDelete))) setToDelete(null);
        }}
      />
    </>
  );
}
