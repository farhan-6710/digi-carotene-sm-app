import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { usePermissions } from "@/hooks/shared/usePermissions";

// The "…" menu of a lead: edit, merge, history and remove
export function LeadMoreActions({ lead, onOpenDialog }) {
  const { canCrm } = usePermissions();
  const canEdit = !lead.converted_client_id;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" size="icon-sm" variant="outline" aria-label="More actions">
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {canEdit ? <DropdownMenuItem onClick={() => onOpenDialog("edit")}>Edit details</DropdownMenuItem> : null}
        {canEdit && canCrm("mergeLeads") ? (
          <DropdownMenuItem onClick={() => onOpenDialog("merge")}>Merge with…</DropdownMenuItem>
        ) : null}
        <DropdownMenuItem onClick={() => onOpenDialog("history")}>View history</DropdownMenuItem>
        {canCrm("deleteLeads") ? (
          <DropdownMenuItem onClick={() => onOpenDialog("delete")}>Remove lead</DropdownMenuItem>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
