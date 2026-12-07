import { MoreHorizontal } from "lucide-react";

import type { LeadMoreActionsProps } from "@/features/crm/types/leadDetailComponents";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";

/** "…" menu: edit, merge, history, remove. */
export function LeadMoreActions({ converted, canMerge, canDelete, onEdit, onMerge, onHistory, onDelete }: LeadMoreActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon-sm" variant="outline" aria-label="More actions">
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {!converted ? <DropdownMenuItem onClick={onEdit}>Edit details</DropdownMenuItem> : null}
        {canMerge ? <DropdownMenuItem onClick={onMerge}>Merge with…</DropdownMenuItem> : null}
        <DropdownMenuItem onClick={onHistory}>View history</DropdownMenuItem>
        {canDelete ? <DropdownMenuItem onClick={onDelete}>Remove lead</DropdownMenuItem> : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
